<script lang="ts">
	type ParticleKind = 'pomegranate' | 'seed' | 'watermelon' | 'sparkle';

	interface RainItem {
		id: number;
		kind: ParticleKind;
		left: number;
		size: number;
		duration: number;
		delay: number;
		sway: number;
		rot: number;
		opacity: number;
		desktopOnly?: boolean;
	}

	// Deterministic, lightweight particle set — animated purely on the GPU
	// compositor via CSS transform: translate3d(...) with zero rAF or canvas repaints.
	const items: RainItem[] = [
		{ id: 1, kind: 'pomegranate', left: 5, size: 22, duration: 19, delay: -4, sway: 18, rot: 22, opacity: 0.42 },
		{ id: 2, kind: 'seed', left: 13, size: 14, duration: 15, delay: -9, sway: -14, rot: -18, opacity: 0.45 },
		{ id: 3, kind: 'watermelon', left: 22, size: 21, duration: 22, delay: -14, sway: 16, rot: 28, opacity: 0.36, desktopOnly: true },
		{ id: 4, kind: 'seed', left: 31, size: 12, duration: 17, delay: -2, sway: -12, rot: 45, opacity: 0.4 },
		{ id: 5, kind: 'pomegranate', left: 40, size: 24, duration: 24, delay: -16, sway: 20, rot: -25, opacity: 0.38 },
		{ id: 6, kind: 'seed', left: 48, size: 15, duration: 16, delay: -7, sway: -16, rot: 20, opacity: 0.44, desktopOnly: true },
		{ id: 7, kind: 'seed', left: 57, size: 13, duration: 18, delay: -12, sway: 14, rot: -22, opacity: 0.4 },
		{ id: 8, kind: 'pomegranate', left: 65, size: 20, duration: 21, delay: -5, sway: -18, rot: 26, opacity: 0.42, desktopOnly: true },
		{ id: 9, kind: 'seed', left: 73, size: 13, duration: 15, delay: -11, sway: 12, rot: -40, opacity: 0.4 },
		{ id: 10, kind: 'watermelon', left: 81, size: 22, duration: 25, delay: -19, sway: -16, rot: -24, opacity: 0.34 },
		{ id: 11, kind: 'seed', left: 89, size: 14, duration: 16, delay: -3, sway: 15, rot: 18, opacity: 0.45, desktopOnly: true },
		{ id: 12, kind: 'pomegranate', left: 95, size: 21, duration: 20, delay: -13, sway: -18, rot: -20, opacity: 0.4 },
		{ id: 13, kind: 'seed', left: 27, size: 13, duration: 19, delay: -15, sway: 12, rot: 24, opacity: 0.38, desktopOnly: true },
		{ id: 14, kind: 'pomegranate', left: 77, size: 23, duration: 23, delay: -8, sway: -15, rot: 18, opacity: 0.36, desktopOnly: true }
	];

	// Twinkling eight-pointed (khatam) stars of the longest night. They stay put
	// and only animate opacity/scale, which the compositor handles for free.
	const stars = [
		{ id: 1, left: 8, top: 14, size: 9, dur: 4.2, delay: -1.1 },
		{ id: 2, left: 23, top: 6, size: 7, dur: 5.6, delay: -3.4 },
		{ id: 3, left: 41, top: 18, size: 6, dur: 4.8, delay: -0.6, desktopOnly: true },
		{ id: 4, left: 58, top: 9, size: 8, dur: 6.1, delay: -2.2 },
		{ id: 5, left: 71, top: 22, size: 6, dur: 5.1, delay: -4.0, desktopOnly: true },
		{ id: 6, left: 93, top: 30, size: 7, dur: 4.5, delay: -1.8 },
		{ id: 7, left: 4, top: 48, size: 6, dur: 5.8, delay: -2.9, desktopOnly: true },
		{ id: 8, left: 96, top: 62, size: 8, dur: 4.9, delay: -0.3, desktopOnly: true }
	];
</script>

<div class="yalda-overlay" aria-hidden="true">
	{#each stars as star (star.id)}
		<svg
			class="yalda-star {star.desktopOnly ? 'yalda-desktop-only' : ''}"
			viewBox="0 0 16 16"
			style="left: {star.left}%; top: {star.top}%; width: {star.size}px; height: {star.size}px; --dur: {star.dur}s; --delay: {star.delay}s;"
		>
			<g fill="#f3d28c">
				<rect x="3.5" y="3.5" width="9" height="9" />
				<rect x="3.5" y="3.5" width="9" height="9" transform="rotate(45 8 8)" />
			</g>
		</svg>
	{/each}
	{#each items as item (item.id)}
		<div
			class="yalda-drop {item.desktopOnly ? 'yalda-desktop-only' : ''}"
			style="
				left: {item.left}%;
				width: {item.size}px;
				height: {item.size}px;
				--dur: {item.duration}s;
				--delay: {item.delay}s;
				--sway: {item.sway}px;
				--rot: {item.rot}deg;
				--op: {item.opacity};
			"
		>
			{#if item.kind === 'pomegranate'}
				<svg viewBox="0 0 24 24" class="h-full w-full" fill="none">
					<path
						d="M12 2.5 14.2 5.2 16.8 3.2 16.2 6.4C19.5 7.7 21.5 10.8 21.5 14.3 21.5 19.2 17.5 22.5 12 22.5 6.5 22.5 2.5 19.2 2.5 14.3 2.5 10.8 4.5 7.7 7.8 6.4L7.2 3.2 9.8 5.2Z"
						fill="#d91e48"
					/>
					<ellipse cx="9" cy="11.5" rx="2.1" ry="1.2" transform="rotate(-32 9 11.5)" fill="#ffd6e0" fill-opacity="0.4" />
				</svg>
			{:else if item.kind === 'seed'}
				<svg viewBox="0 0 16 16" class="h-full w-full" fill="none">
					<path d="M8 1.5C11.8 5.2 12.2 12.2 8 14.5C3.8 12.2 4.2 5.2 8 1.5Z" fill="#e62e58" />
					<circle cx="6.7" cy="6.2" r="1.1" fill="#ffffff" fill-opacity="0.65" />
				</svg>
			{:else if item.kind === 'watermelon'}
				<svg viewBox="0 0 24 24" class="h-full w-full" fill="none">
					<path d="M3 8A9.5 9.5 0 0 0 21 8Z" fill="#2d936c" />
					<path d="M4.5 8A8 8 0 0 0 19.5 8Z" fill="#d8f3dc" />
					<path d="M5.5 8A7 7 0 0 0 18.5 8Z" fill="#e63946" />
					<circle cx="9.2" cy="10.2" r="0.7" fill="#2b1216" />
					<circle cx="12" cy="11.4" r="0.7" fill="#2b1216" />
					<circle cx="14.8" cy="10.2" r="0.7" fill="#2b1216" />
				</svg>
			{:else}
				<svg viewBox="0 0 16 16" class="h-full w-full" fill="none">
					<path d="M8 1L9.6 6.4L15 8L9.6 9.6L8 15L6.4 9.6L1 8L6.4 6.4Z" fill="#f4b942" />
				</svg>
			{/if}
		</div>
	{/each}
</div>

<style>
	.yalda-overlay {
		position: fixed;
		inset: 0;
		pointer-events: none;
		z-index: 30;
		overflow: hidden;
		contain: strict;
		--yalda-h: 100vh;
	}

	@supports (height: 100dvh) {
		.yalda-overlay {
			--yalda-h: 100dvh;
		}
	}

	.yalda-drop {
		position: absolute;
		top: -36px;
		opacity: var(--op);
		will-change: transform;
		animation: yalda-fall var(--dur) linear var(--delay) infinite;
	}

	.yalda-star {
		position: absolute;
		opacity: 0.15;
		will-change: opacity, transform;
		animation: yalda-twinkle var(--dur) ease-in-out var(--delay) infinite;
	}

	@keyframes yalda-twinkle {
		0%,
		100% {
			opacity: 0.15;
			transform: scale(0.7) rotate(0deg);
		}
		50% {
			opacity: 0.7;
			transform: scale(1) rotate(22.5deg);
		}
	}

	@keyframes yalda-fall {
		0% {
			transform: translate3d(0, 0, 0) rotate(0deg);
		}
		50% {
			transform: translate3d(var(--sway), calc(var(--yalda-h) * 0.55), 0) rotate(calc(var(--rot) * 0.5));
		}
		100% {
			transform: translate3d(0, calc(var(--yalda-h) + 64px), 0) rotate(var(--rot));
		}
	}

	@media (max-width: 767px) {
		.yalda-desktop-only {
			display: none;
		}

		.yalda-drop {
			opacity: calc(var(--op) * 0.8);
		}
	}

	@media print {
		.yalda-overlay {
			display: none;
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.yalda-drop,
		.yalda-star {
			display: none;
		}
	}
</style>
