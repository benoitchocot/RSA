<script lang="ts">
	import { onMount } from 'svelte';
	import { getCurrentWindow } from '@tauri-apps/api/window';
	import StepList from '$lib/components/StepList.svelte';
	import PreparationList from '$lib/components/PreparationList.svelte';
	import DungeonList from '$lib/components/DungeonList.svelte';
	import { loadProgress, saveProgress } from '$lib/persistence';
	import { buildDungeonGroups } from '$lib/dungeonGroups';
	import type { PreparationItem, ProgressState, Step } from '$lib/types';
	import { dungeonKey } from '$lib/types';
	import routeData from '$lib/data/route.json';
	import preparationData from '$lib/data/preparation.json';

	const route = routeData as unknown as Step[];
	const preparation = preparationData as unknown as PreparationItem[];
	const dungeonGroups = buildDungeonGroups(route);

	type TabId = 'route' | 'preparation' | 'donjons';

	let activeTab = $state<TabId>('route');
	let progress = $state<ProgressState>({ done: {} });
	let loaded = $state(false);

	const routeDoneCount = $derived(route.filter((s) => progress.done[`route:${s.id}`]).length);
	const preparationDoneCount = $derived(
		preparation.filter((s) => progress.done[`preparation:${s.id}`]).length
	);
	const dungeonDoneCount = $derived(
		dungeonGroups.filter((g) => progress.done[dungeonKey(g.key)]).length
	);

	onMount(async () => {
		progress = await loadProgress();
		loaded = true;
	});

	function toggle(key: string) {
		const done = { ...progress.done, [key]: !progress.done[key] };
		progress = { done };
		if (loaded) saveProgress(progress);
	}

	function closeWindow() {
		getCurrentWindow().close();
	}
</script>

<div class="app">
	<header class="titlebar" data-tauri-drag-region>
		<span class="titlebar-title" data-tauri-drag-region>RSA Overlay — Rush Sylvestre</span>
		<button class="titlebar-close" onclick={closeWindow} aria-label="Fermer">✕</button>
	</header>

	<nav class="tabs">
		<button class:active={activeTab === 'route'} onclick={() => (activeTab = 'route')}>
			Route <span class="count">{routeDoneCount}/{route.length}</span>
		</button>
		<button class:active={activeTab === 'preparation'} onclick={() => (activeTab = 'preparation')}>
			Préparation <span class="count">{preparationDoneCount}/{preparation.length}</span>
		</button>
		<button class:active={activeTab === 'donjons'} onclick={() => (activeTab = 'donjons')}>
			Donjons <span class="count">{dungeonDoneCount}/{dungeonGroups.length}</span>
		</button>
	</nav>

	<main class="content">
		{#if activeTab === 'route'}
			<StepList steps={route} category="route" done={progress.done} ontoggle={toggle} />
		{:else if activeTab === 'preparation'}
			<PreparationList items={preparation} done={progress.done} ontoggle={toggle} />
		{:else}
			<DungeonList groups={dungeonGroups} done={progress.done} ontoggle={toggle} />
		{/if}
	</main>
</div>

<style>
	:global(html),
	:global(body) {
		margin: 0;
		height: 100%;
		background: transparent;
		font-family: Inter, Avenir, Helvetica, Arial, sans-serif;
		color: #f0f0f0;
	}

	.app {
		display: flex;
		flex-direction: column;
		height: 100vh;
		border-radius: 10px;
		overflow: hidden;
		background: rgba(20, 20, 24, 0.88);
		border: 1px solid rgba(255, 255, 255, 0.08);
	}

	.titlebar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.5rem 0.6rem;
		background: rgba(255, 255, 255, 0.04);
		font-size: 0.85rem;
		font-weight: 600;
		-webkit-user-select: none;
		user-select: none;
	}

	.titlebar-close {
		background: transparent;
		border: none;
		color: inherit;
		opacity: 0.6;
		cursor: pointer;
		font-size: 0.9rem;
		line-height: 1;
		padding: 0.1rem 0.3rem;
	}

	.titlebar-close:hover {
		opacity: 1;
		color: #ff6b6b;
	}

	.tabs {
		display: flex;
		gap: 0.25rem;
		padding: 0.4rem 0.6rem;
		border-bottom: 1px solid rgba(255, 255, 255, 0.08);
	}

	.tabs button {
		flex: 1;
		background: transparent;
		border: none;
		color: inherit;
		opacity: 0.6;
		padding: 0.35rem 0.5rem;
		border-radius: 6px;
		cursor: pointer;
		font-size: 0.85rem;
	}

	.tabs button.active {
		opacity: 1;
		background: rgba(255, 255, 255, 0.08);
	}

	.count {
		opacity: 0.6;
		font-variant-numeric: tabular-nums;
	}

	.content {
		flex: 1 1 auto;
		overflow-y: auto;
		padding: 0.5rem;
	}
</style>
