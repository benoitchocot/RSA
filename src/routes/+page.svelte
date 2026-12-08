<script lang="ts">
	import { onDestroy, onMount } from 'svelte';
	import { getCurrentWindow } from '@tauri-apps/api/window';
	import StepList from '$lib/components/StepList.svelte';
	import PreparationList from '$lib/components/PreparationList.svelte';
	import DungeonList from '$lib/components/DungeonList.svelte';
	import DetailedStepView from '$lib/components/DetailedStepView.svelte';
	import { loadProgress, saveProgress } from '$lib/persistence';
	import { initWindowState } from '$lib/windowState';
	import { buildDungeonGroups } from '$lib/dungeonGroups';
	import { matches } from '$lib/search';
	import { enableReadingShortcuts, disableReadingShortcuts } from '$lib/readingShortcuts';
	import type { DetailedRouteStep, PreparationItem, ProgressState, Step } from '$lib/types';
	import { dungeonKey } from '$lib/types';
	import routeData from '$lib/data/route.json';
	import preparationData from '$lib/data/preparation.json';

	const route = routeData as unknown as Step[];
	const preparation = preparationData as unknown as PreparationItem[];
	const dungeonGroups = buildDungeonGroups(route);

	// Charge automatiquement tous les fichiers de détail pas-à-pas
	// (un fichier par zone/étape, voir src/lib/data/pilot/) : ajouter un
	// nouveau fichier dans ce dossier suffit, pas besoin de toucher ce fichier.
	const detailModules = import.meta.glob('../lib/data/pilot/*.json', { eager: true });
	const detailsByStepId: Record<number, DetailedRouteStep> = {};
	for (const mod of Object.values(detailModules)) {
		const detail = (mod as { default: DetailedRouteStep }).default;
		detailsByStepId[detail.routeStepId] = detail;
	}

	type TabId = 'route' | 'preparation' | 'donjons';

	let activeTab = $state<TabId>('route');
	let progress = $state<ProgressState>({ done: {} });
	let loaded = $state(false);
	let searchQuery = $state('');

	// Mode lecture façon Ganymede : un guide à la fois, plein écran,
	// navigable aux raccourcis clavier globaux (marchent même avec Dofus au
	// premier plan) pour ne jamais avoir à cliquer sur l'overlay en jouant.
	let readingStepId = $state<number | null>(null);
	let readingIndex = $state(0);
	const readingDetail = $derived(
		readingStepId !== null ? detailsByStepId[readingStepId] : undefined
	);

	function openGuide(stepId: number) {
		readingStepId = stepId;
		readingIndex = 0;
	}

	function closeGuide() {
		readingStepId = null;
	}

	$effect(() => {
		if (!readingDetail) return;
		enableReadingShortcuts({
			onPrevious: () => {
				if (readingIndex > 0) readingIndex -= 1;
			},
			onNext: () => {
				if (readingIndex < readingDetail.microSteps.length - 1) readingIndex += 1;
			},
			onMarkDoneAndNext: () => {
				const order = readingDetail.microSteps[readingIndex].order;
				const key = `micro:${readingDetail.routeStepId}:${order}`;
				const wasDone = progress.done[key];
				toggle(key);
				if (!wasDone && readingIndex < readingDetail.microSteps.length - 1) {
					readingIndex += 1;
				}
			},
			onExit: closeGuide
		});
		return () => {
			disableReadingShortcuts();
		};
	});

	const routeDoneCount = $derived(route.filter((s) => progress.done[`route:${s.id}`]).length);
	const preparationDoneCount = $derived(
		preparation.filter((s) => progress.done[`preparation:${s.id}`]).length
	);
	const dungeonDoneCount = $derived(
		dungeonGroups.filter((g) => progress.done[dungeonKey(g.key)]).length
	);

	const filteredRoute = $derived(
		route.filter((s) => matches(searchQuery, s.title, s.zone, ...s.tags))
	);
	const filteredPreparation = $derived(
		preparation.filter((item) => matches(searchQuery, item.title))
	);
	const filteredDungeonGroups = $derived(
		dungeonGroups.filter(
			(g) => matches(searchQuery, g.name) || g.steps.some((s) => matches(searchQuery, s.title))
		)
	);

	let cleanupWindowState: (() => void) | undefined;

	onMount(async () => {
		progress = await loadProgress();
		loaded = true;
		cleanupWindowState = await initWindowState();
	});

	onDestroy(() => {
		cleanupWindowState?.();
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
		<span class="titlebar-title" data-tauri-drag-region>
			<span class="titlebar-mark">🌲</span> Rush Sylvestre
		</span>
		<button class="titlebar-close" onclick={closeWindow} aria-label="Fermer">✕</button>
	</header>

	{#if readingDetail}
		<main class="content reading">
			<DetailedStepView
				detail={readingDetail}
				done={progress.done}
				ontoggle={toggle}
				index={readingIndex}
				onindexchange={(i) => (readingIndex = i)}
				onexit={closeGuide}
			/>
		</main>
	{:else}
		<nav class="tabs">
			<button class:active={activeTab === 'route'} onclick={() => (activeTab = 'route')}>
				Route <span class="count">{routeDoneCount}/{route.length}</span>
			</button>
			<button
				class:active={activeTab === 'preparation'}
				onclick={() => (activeTab = 'preparation')}
			>
				Préparation <span class="count">{preparationDoneCount}/{preparation.length}</span>
			</button>
			<button class:active={activeTab === 'donjons'} onclick={() => (activeTab = 'donjons')}>
				Donjons <span class="count">{dungeonDoneCount}/{dungeonGroups.length}</span>
			</button>
		</nav>

		<div class="search">
			<input type="search" placeholder="Rechercher…" bind:value={searchQuery} />
		</div>

		<main class="content">
			{#if activeTab === 'route'}
				<StepList
					steps={filteredRoute}
					category="route"
					done={progress.done}
					ontoggle={toggle}
					{detailsByStepId}
					onopenguide={openGuide}
				/>
			{:else if activeTab === 'preparation'}
				<PreparationList items={filteredPreparation} done={progress.done} ontoggle={toggle} />
			{:else}
				<DungeonList groups={filteredDungeonGroups} done={progress.done} ontoggle={toggle} />
			{/if}
		</main>
	{/if}
</div>

<style>
	.app {
		display: flex;
		flex-direction: column;
		height: 100vh;
		border-radius: 10px;
		overflow: hidden;
		background: rgba(22, 17, 12, 0.92);
		border: 1px solid var(--rsa-border-strong);
		color: var(--rsa-text);
		font-family: Inter, Avenir, Helvetica, Arial, sans-serif;
	}

	.titlebar {
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0.5rem 0.7rem;
		background: var(--rsa-bg-elevated);
		border-bottom: 1px solid var(--rsa-border);
		font-size: 0.85rem;
		font-weight: 600;
		letter-spacing: 0.02em;
		-webkit-user-select: none;
		user-select: none;
	}

	.titlebar-title {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		color: var(--rsa-accent-strong);
	}

	.titlebar-mark {
		font-size: 0.9rem;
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
		color: var(--rsa-danger);
	}

	.tabs {
		display: flex;
		gap: 0.2rem;
		padding: 0.5rem 0.6rem 0;
		border-bottom: 1px solid var(--rsa-border);
	}

	.tabs button {
		flex: 1;
		background: transparent;
		border: none;
		border-bottom: 2px solid transparent;
		color: var(--rsa-text-muted);
		padding: 0.35rem 0.4rem 0.5rem;
		cursor: pointer;
		font-size: 0.78rem;
		font-weight: 600;
		text-transform: uppercase;
		letter-spacing: 0.04em;
		transition:
			color 0.15s,
			border-color 0.15s;
	}

	.tabs button.active {
		color: var(--rsa-accent-strong);
		border-bottom-color: var(--rsa-accent);
	}

	.count {
		opacity: 0.75;
		font-variant-numeric: tabular-nums;
		font-weight: 400;
		text-transform: none;
		letter-spacing: normal;
	}

	.search {
		padding: 0.5rem 0.6rem 0;
	}

	.search input {
		width: 100%;
		box-sizing: border-box;
		background: var(--rsa-bg-card);
		border: 1px solid var(--rsa-border);
		border-radius: 6px;
		color: inherit;
		padding: 0.35rem 0.5rem;
		font-size: 0.85rem;
		transition: border-color 0.15s;
	}

	.search input:focus {
		outline: none;
		border-color: var(--rsa-border-strong);
	}

	.search input::placeholder {
		color: var(--rsa-text-faint);
	}

	.content {
		flex: 1 1 auto;
		overflow-y: auto;
		padding: 0.5rem;
	}
</style>
