<script lang="ts">
	import '../app.css';
	import { onMount, type Component } from 'svelte';
	import { dev, version } from '$app/environment';
	import { page } from '$app/stores';
	import { gotoApp, appPath } from '$lib/navigation';
	import {
		authToken,
		user,
		theme,
		yaldaSeasonState,
		customThemes,
		sidebarCollapsed
	} from '$lib/stores';
	import { setAuthContext, getAuthContext } from '$lib/auth-context';
	import Sidebar from '$lib/Sidebar.svelte';
	import Navbar from '$lib/Navbar.svelte';
	import '$lib/notifications'; // Initialize notification service
	import { themeChange } from 'theme-change';
	import logger from '$lib/logger';
	import { network } from '$lib/network';
	import ToastContainer from '$lib/ToastContainer.svelte';
	import { PersistQueryClientProvider } from '@tanstack/svelte-query-persist-client';
	import { queryClient, queryPersistOptions } from '$lib/queryClient';
	import { idlePrefetchRoutes } from '$lib/queries/prefetch';
	import { getTehranToday } from '$lib/queries/timeEntries';
	import { decideSeasonTheme } from '$lib/yalda/yaldaSeason';
	import { moonPhase, moonSvgDataUri, yaldaNight } from '$lib/yalda/yaldaMoon';
	import { auth } from '$lib/api';
	import { SvelteQueryDevtools } from '@tanstack/svelte-query-devtools';
	import SyncIndicator from '$lib/SyncIndicator.svelte';
	import PwaPrompt from '$lib/PwaPrompt.svelte';
	import MobileTabBar from '$lib/MobileTabBar.svelte';
	import { syncThemeColorMeta } from '$lib/themeMeta';
	import { pwaInfo } from 'virtual:pwa-info';
	import { base } from '$app/paths';

	const manifestHref = $derived.by(() => {
		const href = pwaInfo?.webManifest?.href;
		if (href && (href.startsWith('/') || href.startsWith('http'))) return href;
		const prefix = base.endsWith('/') ? base : `${base}/`;
		return `${prefix}manifest.webmanifest`;
	});

	let { children } = $props();
	let isTauri = $state(false);
	let YaldaOverlay = $state<Component | null>(null);
	// Until the persisted theme loads, $theme is the default, so skip the effect
	// (app.html already set data-yalda-effects) to avoid a remove/re-add blink.
	let themeReady = $state(false);
	$effect(() => {
		if (!themeReady) return;
		const active = $theme === 'yalda';
		if (typeof document !== 'undefined') {
			if (active) {
				document.documentElement.setAttribute('data-yalda-effects', 'on');
				document.documentElement.style.setProperty(
					'--yalda-moon',
					moonSvgDataUri(moonPhase(yaldaNight(getTehranToday())))
				);
			} else {
				document.documentElement.removeAttribute('data-yalda-effects');
				document.documentElement.style.removeProperty('--yalda-moon');
			}
		}
		let cancelled = false;
		if (active) {
			import('$lib/yalda/YaldaOverlay.svelte').then((m) => {
				if (!cancelled) YaldaOverlay = m.default;
			});
		} else {
			YaldaOverlay = null;
		}
		return () => {
			cancelled = true;
		};
	});
	let authInitialized = $state(false);
	let drawerCheckbox = $state<HTMLInputElement>();

	// Set up authentication context
	const authStore = setAuthContext();

	onMount(async () => {
		// Initialize theme-change immediately (no DOMContentLoaded wait)
		themeChange(false);
		theme.initialized.then(() => (themeReady = true));
		// Seasonal auto-theme: wait for persisted values so we don't read the default 'light'.
		Promise.all([theme.initialized, yaldaSeasonState.initialized]).then(([t, s]) => {
			const r = decideSeasonTheme(getTehranToday(), t, s);
			if (r.theme) theme.set(r.theme);
			if (r.state !== s) yaldaSeasonState.set(r.state);
		});
		try {
			const { getCurrentWindow } = await import('@tauri-apps/api/window');
			const currentWindow = getCurrentWindow();
			currentWindow; // Test if it works
			isTauri = true;

			// Listen for single instance event
			const { listen } = await import('@tauri-apps/api/event');
			listen('single-instance', async () => {
				await currentWindow.unminimize();
				await currentWindow.show();
				await currentWindow.setFocus();
			});

			// Listen for theme change events from other windows
			listen('theme-changed', (event) => {
				const payload = event.payload as {
					theme: string;
					isCustom: boolean;
					customVars?: Record<string, string>;
				};
				const { theme, isCustom, customVars } = payload;
				if (isCustom && customVars) {
					document.documentElement.setAttribute('data-theme', '');
					for (const [key, value] of Object.entries(customVars)) {
						document.documentElement.style.setProperty(key, value as string);
					}
				} else {
					document.documentElement.setAttribute('data-theme', theme);
				}
				if (theme === 'yalda' && !isCustom) {
					document.documentElement.setAttribute('data-yalda-effects', 'on');
				} else {
					document.documentElement.removeAttribute('data-yalda-effects');
				}
			});
		} catch {
			isTauri = false;
		}

		// Initialize authentication state
		authStore.initialize();

		// Wait for persistent stores to finish loading before marking auth as initialized
		const [tokenValue, userValue] = await Promise.all([authToken.initialized, user.initialized]);
		logger.log('[AuthInit] Stores loaded:', {
			token: tokenValue ? 'exists' : 'null',
			user: userValue ? 'exists' : 'null'
		});

		// Refresh the profile from the server so permission flags (e.g. is_staff)
		// are current. A stored user from an older session may lack is_staff,
		// which hides admin-only UI (tag management). Offline or transient
		// server errors keep the stored user unchanged.
		if ($authToken) {
			try {
				const freshUser = await auth.getUser();
				user.set(freshUser);
			} catch {
				// keep the stored user (offline or transient server error)
			}
		}

		authInitialized = true;
		logger.log('[AuthInit] authInitialized set to true');

		// Warm the pages the user is most likely to open, one query-set per idle
		// slot so warming never competes with real interaction work.
		if ($authToken) {
			idlePrefetchRoutes(['/timer', '/dashboard', '/entries']);
		}
	});

	// Apply theme to document
	$effect(() => {
		if (typeof document !== 'undefined') {
			applyTheme($theme);
			// Browser chrome (PWA status bar / tab strip) follows the theme.
			// Immediate pass + double rAF so DaisyUI vars have settled on
			// getComputedStyle before we paint hex into <meta name="theme-color">.
			syncThemeColorMeta();
			let cancelled = false;
			requestAnimationFrame(() => {
				requestAnimationFrame(() => {
					if (!cancelled) syncThemeColorMeta();
				});
			});

			// Emit theme change event to other windows
			if (isTauri) {
				import('@tauri-apps/api/event')
					.then(({ emit }) => {
						emit('theme-changed', {
							theme: $theme,
							isCustom: $theme in $customThemes,
							customVars: $customThemes[$theme]
						});
					})
					.catch((err) => logger.error('Failed to emit theme change event:', err));
			}

			return () => {
				cancelled = true;
			};
		}
	});

	// Authentication guard - redirect to login if not authenticated
	$effect(() => {
		if (!authInitialized) return;

		if ($authToken === null) {
			// Only redirect if we're not already on the login page
			// ($page.url.pathname includes the deployment base path, if any)
			if ($page.url.pathname !== appPath('/')) {
				gotoApp('/');
			}
			return;
		}

		// If authenticated and still on login page, go to dashboard
		if ($page.url.pathname === appPath('/')) {
			gotoApp('/dashboard');
		}
	});

	function applyTheme(themeName: string | null) {
		// Clear any previous inline vars from custom themes
		document.documentElement.style.cssText = '';
		if ($theme in $customThemes) {
			document.documentElement.setAttribute('data-theme', '');
			const vars = $customThemes[$theme];
			for (const [key, value] of Object.entries(vars)) {
				document.documentElement.style.setProperty(key, String(value));
			}
			// Keep theme name in storage so theme-change remembers selection
			if (typeof localStorage !== 'undefined') {
				localStorage.setItem('theme', themeName as string);
			}
		} else {
			// Let theme-change handle applying and persisting the theme
			if (typeof localStorage !== 'undefined') {
				localStorage.setItem('theme', themeName as string);
			}
			themeChange(false);
		}
	}

	// Check if current page is login page
	const isLoginPage = $derived($page.url.pathname === appPath('/'));

	// Helper function to format last online time
	function formatLastOnline(date: Date | null): string {
		if (!date) return 'never';
		return date.toLocaleTimeString([], {
			hour: '2-digit',
			minute: '2-digit',
			second: '2-digit'
		});
	}

	// Only show main layout for authenticated users
	const showMainLayout = $derived($authToken && !isLoginPage);
</script>

<svelte:head>
	{#if pwaInfo}
		<link rel="manifest" href={manifestHref} />
	{/if}
</svelte:head>

<PersistQueryClientProvider client={queryClient} persistOptions={queryPersistOptions}>
	{#if YaldaOverlay}
		<YaldaOverlay />
	{/if}

	{#if dev}
		<!-- TanStack Query Devtools (dev only; toggle stored in localStorage) -->
		<SvelteQueryDevtools />
	{/if}

	{#if !authInitialized}
		<!-- Loading screen during auth initialization -->
		<div class="min-h-dvh flex items-center justify-center bg-base-200">
			<div class="text-center">
				<span class="loading loading-spinner loading-lg text-primary"></span>
				<p class="mt-4 text-base-content/70">Loading...</p>
			</div>
		</div>
	{:else if showMainLayout}
		<!-- Main authenticated layout using DaisyUI Drawer -->
		<div class="drawer lg:drawer-open min-h-dvh">
			<!-- Drawer toggle input -->
			<input id="app-drawer" type="checkbox" class="drawer-toggle" bind:this={drawerCheckbox} />

			<!-- Drawer content (main content area with navbar) -->
			<div class="drawer-content flex flex-col">
				<Navbar />

				<!-- Offline Banner - positioned below navbar -->
				{#if !$network.isOnline}
					<div class="alert alert-error px-4 py-3 shadow-lg sticky top-14 z-40">
						<div class="flex items-center justify-between w-full">
							<div class="flex items-center gap-3">
								<!-- Pulsing offline icon -->
								<span class="relative flex h-3 w-3">
									<span
										class="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75"
									></span>
									<span class="relative inline-flex rounded-full h-3 w-3 bg-white"></span>
								</span>

								<div class="flex flex-col">
									<span class="font-bold">No Internet Connection</span>
									<span class="text-sm opacity-90">
										Showing cached data from {formatLastOnline($network.lastOnline)}
									</span>
								</div>
							</div>

							<!-- Reconnection status -->
							{#if $network.isChecking}
								<div class="flex items-center gap-2">
									<span class="loading loading-spinner loading-sm"></span>
									<span class="text-sm">Reconnecting...</span>
								</div>
							{/if}
						</div>
					</div>
				{/if}
				{#if $theme === 'yalda'}
					<img
						src={`${base}/yalda/pomegranate-corner.webp`}
						alt=""
						aria-hidden="true"
						class="yalda-content-pomegranate left-0 transition-[left] duration-300 ease-in-out {$sidebarCollapsed
							? 'lg:left-[4.5rem]'
							: 'lg:left-64'}"
						decoding="async"
						fetchpriority="low"
					/>
				{/if}

				<!-- Main page content -->
				<main class="relative z-[1] flex-1 p-4 lg:p-6 pb-[calc(1rem+var(--tab-bar-height))] lg:pb-6">
					{@render children()}
				</main>

				<!-- Subtle global sync indicator while any query is fetching -->
				<SyncIndicator />
				<MobileTabBar />
			</div>

			<!-- Drawer side (sidebar) -->
			<Sidebar />
		</div>
	{:else}
		<!-- Login page or other non-authenticated content -->
		<div class="min-h-dvh">
			{@render children()}
		</div>
	{/if}

	<!-- Toast notifications - visible on all pages -->
	<ToastContainer />

	<!-- PWA install banner (web builds only; no-op in Tauri) -->
	<PwaPrompt />
</PersistQueryClientProvider>

<style>
	/* Custom styles for better spacing */
	.drawer-content {
		display: flex;
		flex-direction: column;
	}

	main {
		flex: 1;
	}

	.yalda-content-pomegranate {
		position: fixed;
		bottom: 0;
		z-index: 0;
		width: clamp(170px, 18vw, 250px);
		height: auto;
		pointer-events: none;
		user-select: none;
		opacity: 0.72;
		mix-blend-mode: lighten;
		animation: yalda-corner-fade 600ms ease-out;
		-webkit-mask-image: radial-gradient(ellipse 88% 88% at 16% 86%, #000 58%, transparent 98%);
		mask-image: radial-gradient(ellipse 88% 88% at 16% 86%, #000 58%, transparent 98%);
	}

	@keyframes yalda-corner-fade {
		from {
			opacity: 0;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.yalda-content-pomegranate {
			animation: none;
		}
	}

	@media (max-height: 520px) {
		.yalda-content-pomegranate {
			display: none;
		}
	}

	@media (max-width: 1023px) {
		.yalda-content-pomegranate {
			bottom: var(--tab-bar-height, 3.5rem);
			width: 165px;
			opacity: 0.65;
		}
	}

	@media (max-width: 767px) {
		.yalda-content-pomegranate {
			width: 115px;
			opacity: 0.52;
		}
	}
</style>
