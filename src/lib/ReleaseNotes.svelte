<script lang="ts">
	let { current, target, notes }: { current: string; target?: string; notes?: string } = $props();
	const changes = $derived(
		(notes ?? '').split(/\r?\n/).map((line) => line.trim().replace(/^[-*•]\s+/, '')).filter(Boolean)
	);
</script>

<div class="min-w-0 text-left">
	<h3 class="text-sm font-bold">
		{target ? `Time Tracker v${target}` : 'New version available'}
	</h3>
	<p class="text-xs opacity-70">Installed v{current}</p>
	{#if changes.length}
		<ul class="mt-2 max-h-[35dvh] list-disc space-y-1 overflow-y-auto break-words pl-5 text-sm">
			{#each changes as change}
				<li>{change}</li>
			{/each}
		</ul>
	{:else}
		<p class="mt-2 text-sm">Release notes are unavailable for this update.</p>
	{/if}
</div>
