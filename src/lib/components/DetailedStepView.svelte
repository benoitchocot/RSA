<script lang="ts">
	import { openUrl } from '@tauri-apps/plugin-opener';
	import { writeText } from '@tauri-apps/plugin-clipboard-manager';
	import type { DetailedRouteStep } from '$lib/types';

	let {
		detail,
		done,
		ontoggle
	}: {
		detail: DetailedRouteStep;
		done: Record<string, boolean>;
		ontoggle: (key: string) => void;
	} = $props();

	let index = $state(0);

	const total = $derived(detail.microSteps.length);
	const current = $derived(detail.microSteps[index]);
	const currentSource = $derived(detail.sourceGuides[current.sourceGuideIndex]);
	const sourceChanged = $derived(
		index > 0 &&
			detail.microSteps[index - 1].sourceGuideIndex !== current.sourceGuideIndex
	);

	function microKey(order: number): string {
		return `micro:${detail.routeStepId}:${order}`;
	}

	function checklistKey(order: number, i: number): string {
		return `micro-check:${detail.routeStepId}:${order}:${i}`;
	}

	function goTo(i: number) {
		if (i < 0 || i >= total) return;
		index = i;
	}

	function toggleAndNext(order: number) {
		const key = microKey(order);
		const wasDone = done[key];
		ontoggle(key);
		if (!wasDone && index < total - 1) {
			index += 1;
		}
	}

	function openSource() {
		openUrl(currentSource.url);
	}

	let copiedText = $state<string | null>(null);
	let copiedTimer: ReturnType<typeof setTimeout> | undefined;

	function copyToClipboard(text: string) {
		writeText(text);
		copiedText = text;
		if (copiedTimer) clearTimeout(copiedTimer);
		copiedTimer = setTimeout(() => (copiedText = null), 1200);
	}

	function coordsValue(coords: string): string {
		// "[-82,37]" -> "-82,37"
		return coords.replace(/^\[|\]$/g, '');
	}
</script>

<div class="detailed">
	<div class="progress-row">
		<span class="position">Étape {index + 1} / {total}</span>
		{#if current.coords}
			<button
				class="badge coords"
				type="button"
				title="Cliquer pour copier les coordonnées"
				onclick={() => copyToClipboard(coordsValue(current.coords ?? ''))}
			>
				{copiedText === coordsValue(current.coords) ? 'Copié !' : current.coords}
			</button>
		{/if}
		{#if current.zone}<span class="badge zone">{current.zone}</span>{/if}
	</div>

	<div class="progress-bar">
		<div class="progress-fill" style={`width:${((index + 1) / total) * 100}%`}></div>
	</div>

	<div class="step-nav">
		<button onclick={() => goTo(index - 1)} disabled={index === 0}>◀ Précédente</button>
		<button
			class="done-toggle"
			class:is-done={done[microKey(current.order)]}
			onclick={() => toggleAndNext(current.order)}
		>
			{done[microKey(current.order)] ? '✓ Fait' : 'Marquer fait et suivant'}
		</button>
		<button onclick={() => goTo(index + 1)} disabled={index === total - 1}>Suivante ▶</button>
	</div>

	{#if sourceChanged}
		<p class="source-change">↳ La suite vient d'un autre guide : {currentSource.name}</p>
	{/if}

	<p class="text">{current.text}</p>

	{#if current.checklist.length}
		<ul class="checklist">
			{#each current.checklist as item, i}
				{@const key = checklistKey(current.order, i)}
				<li>
					<button class="checkbox" type="button" onclick={() => ontoggle(key)}>
						{done[key] ? '✓' : ''}
					</button>
					<span class:done={done[key]}>{item}</span>
				</li>
			{/each}
		</ul>
	{/if}

	<p class="source">
		Source : {currentSource.name} — rédigé par {currentSource.author} ·
		<button class="link" onclick={openSource}>voir sur Ganymede</button>
	</p>
</div>

<style>
	.detailed {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		padding: 0.6rem;
		background: rgba(255, 255, 255, 0.03);
		border-radius: 8px;
	}

	.progress-row {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.8rem;
		opacity: 0.8;
	}

	.position {
		font-weight: 600;
		font-variant-numeric: tabular-nums;
	}

	.badge {
		font-size: 0.7rem;
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		background: rgba(255, 170, 80, 0.3);
		white-space: nowrap;
		border: none;
		color: inherit;
		font-family: inherit;
	}

	.badge.zone {
		background: rgba(110, 170, 255, 0.25);
	}

	.badge.coords {
		cursor: pointer;
	}

	.badge.coords:hover {
		background: rgba(255, 170, 80, 0.5);
	}

	.progress-bar {
		height: 4px;
		border-radius: 2px;
		background: rgba(255, 255, 255, 0.1);
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		background: #6ee7a0;
		transition: width 0.15s;
	}

	.step-nav {
		display: flex;
		gap: 0.35rem;
	}

	.step-nav button {
		flex: 1 1 auto;
		background: rgba(255, 255, 255, 0.07);
		border: 1px solid rgba(255, 255, 255, 0.1);
		border-radius: 6px;
		color: inherit;
		padding: 0.35rem 0.4rem;
		font-size: 0.78rem;
		cursor: pointer;
	}

	.step-nav button:disabled {
		opacity: 0.3;
		cursor: default;
	}

	.done-toggle {
		flex: 1.4 1 auto;
		font-weight: 600;
	}

	.done-toggle.is-done {
		background: rgba(110, 231, 160, 0.2);
		border-color: rgba(110, 231, 160, 0.4);
	}

	.text {
		margin: 0;
		font-size: 0.88rem;
		white-space: pre-wrap;
		line-height: 1.4;
	}

	.checklist {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.checklist li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.checklist .checkbox {
		flex: 0 0 auto;
		width: 1.2rem;
		height: 1.2rem;
		border-radius: 4px;
		border: 1px solid rgba(255, 255, 255, 0.3);
		background: transparent;
		color: #6ee7a0;
		font-weight: bold;
		cursor: pointer;
		padding: 0;
		font-size: 0.7rem;
	}

	.checklist span.done {
		opacity: 0.5;
		text-decoration: line-through;
	}

	.source {
		margin: 0;
		font-size: 0.72rem;
		opacity: 0.55;
	}

	.source-change {
		margin: 0;
		font-size: 0.75rem;
		padding: 0.3rem 0.5rem;
		border-radius: 6px;
		background: rgba(110, 170, 255, 0.15);
		border: 1px solid rgba(110, 170, 255, 0.3);
	}

	.source .link {
		background: none;
		border: none;
		padding: 0;
		color: #8ab4ff;
		cursor: pointer;
		font-size: inherit;
		text-decoration: underline;
	}
</style>
