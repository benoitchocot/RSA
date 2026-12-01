<script lang="ts">
	import type { DetailedRouteStep, Step, StepCategory } from '$lib/types';
	import { dungeonKey } from '$lib/types';
	import DetailedStepView from './DetailedStepView.svelte';

	let {
		steps,
		category,
		done,
		ontoggle,
		detailsByStepId = {}
	}: {
		steps: Step[];
		category: StepCategory;
		done: Record<string, boolean>;
		ontoggle: (key: string) => void;
		detailsByStepId?: Record<number, DetailedRouteStep>;
	} = $props();

	let expanded = $state<Set<number>>(new Set());
	let detailedOpen = $state<Set<number>>(new Set());

	function keyOf(step: Step): string {
		return `${category}:${step.id}`;
	}

	function toggleExpanded(id: number) {
		const next = new Set(expanded);
		if (next.has(id)) {
			next.delete(id);
		} else {
			next.add(id);
		}
		expanded = next;
	}

	function toggleDetailed(id: number) {
		const next = new Set(detailedOpen);
		if (next.has(id)) {
			next.delete(id);
		} else {
			next.add(id);
		}
		detailedOpen = next;
	}
</script>

<ul class="steps">
	{#each steps as step (step.id)}
		{@const key = keyOf(step)}
		{@const isDone = done[key] ?? false}
		{@const isOpen = expanded.has(step.id)}
		<li class="step" class:done={isDone}>
			<div class="step-row">
				<button
					class="checkbox"
					type="button"
					aria-label={`Étape ${step.id} terminée`}
					onclick={() => ontoggle(key)}
				>
					{isDone ? '✓' : ''}
				</button>
				<button class="step-main" type="button" onclick={() => toggleExpanded(step.id)}>
					<span class="step-number">{step.id}</span>
					<span class="step-title">{step.title}</span>
					<span class="step-meta">
						{#if step.zone}<span class="badge zone">{step.zone}</span>{/if}
						{#if step.quest_count}<span class="badge">{step.quest_count} quêtes</span>{/if}
						{#if step.dungeon_count}<span class="badge">{step.dungeon_count} donjons</span>{/if}
						{#each step.tags as tag}<span class="badge warn">{tag}</span>{/each}
					</span>
				</button>
				<span class="chevron" class:open={isOpen}>▾</span>
			</div>

			{#if isOpen}
				<div class="step-details">
					{#if detailsByStepId[step.id]}
						<button class="detail-toggle" onclick={() => toggleDetailed(step.id)}>
							{detailedOpen.has(step.id)
								? '▲ Masquer le détail pas-à-pas'
								: '📖 Voir le détail pas-à-pas (Ganymede)'}
						</button>
						{#if detailedOpen.has(step.id)}
							<DetailedStepView detail={detailsByStepId[step.id]} {done} {ontoggle} />
						{/if}
					{/if}
					{#each step.notes as note}
						<p class="note">{note}</p>
					{/each}
					{#if step.dungeons.length}
						<div class="detail-group">
							<h4>Donjons</h4>
							<ul>
								{#each step.dungeons as d}
									{@const dKey = dungeonKey(d.path ?? d.name)}
									<li>
										{d.name}
										{#if done[dKey]}<span class="badge shared">déjà fait</span>{/if}
									</li>
								{/each}
							</ul>
						</div>
					{/if}
					{#if step.related_quests.length}
						<div class="detail-group">
							<h4>Quêtes concernées</h4>
							<ul>
								{#each step.related_quests as q}
									<li>{q}</li>
								{/each}
							</ul>
						</div>
					{/if}
					{#if step.related_achievements.length}
						<div class="detail-group">
							<h4>Succès concernés</h4>
							<ul>
								{#each step.related_achievements as a}
									<li>{a}</li>
								{/each}
							</ul>
						</div>
					{/if}
				</div>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.steps {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.step {
		border-radius: 8px;
		background: var(--rsa-bg-card);
		border: 1px solid var(--rsa-border);
	}

	.step.done {
		opacity: 0.55;
	}

	.step-row {
		display: flex;
		align-items: center;
		gap: 0.5rem;
		padding: 0.4rem 0.5rem;
	}

	.checkbox {
		flex: 0 0 auto;
		width: 1.4rem;
		height: 1.4rem;
		border-radius: 4px;
		border: 1px solid var(--rsa-border-strong);
		background: transparent;
		color: var(--rsa-green);
		font-weight: bold;
		cursor: pointer;
		padding: 0;
	}

	.checkbox:hover {
		border-color: var(--rsa-accent);
	}

	.step-main {
		flex: 1 1 auto;
		display: flex;
		align-items: center;
		gap: 0.55rem;
		min-width: 0;
		background: transparent;
		border: none;
		color: inherit;
		text-align: left;
		cursor: pointer;
		padding: 0;
	}

	.step-number {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.5rem;
		height: 1.5rem;
		border-radius: 50%;
		background: var(--rsa-accent);
		color: var(--rsa-accent-text);
		font-size: 0.72rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.step.done .step-number {
		background: transparent;
		border: 1px solid var(--rsa-border-strong);
		color: var(--rsa-text-muted);
	}

	.step-title {
		flex: 1 1 auto;
		font-weight: 600;
		overflow: hidden;
		text-overflow: ellipsis;
		white-space: nowrap;
	}

	.step-meta {
		flex: 0 0 auto;
		display: flex;
		gap: 0.25rem;
	}

	.badge {
		font-size: 0.7rem;
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		background: rgba(241, 231, 214, 0.1);
		white-space: nowrap;
	}

	.badge.zone {
		background: rgba(127, 180, 232, 0.2);
		color: var(--rsa-blue);
	}

	.badge.warn {
		background: rgba(217, 165, 63, 0.22);
		color: var(--rsa-accent-strong);
	}

	.badge.shared {
		background: rgba(127, 207, 143, 0.2);
		color: var(--rsa-green);
	}

	.chevron {
		flex: 0 0 auto;
		opacity: 0.5;
		transition: transform 0.15s;
	}

	.chevron.open {
		transform: rotate(180deg);
	}

	.step-details {
		padding: 0 0.5rem 0.6rem 2.4rem;
		font-size: 0.85rem;
		display: flex;
		flex-direction: column;
		gap: 0.4rem;
	}

	.note {
		margin: 0;
		opacity: 0.9;
	}

	.detail-toggle {
		align-self: flex-start;
		background: var(--rsa-accent);
		border: none;
		border-radius: 6px;
		color: var(--rsa-accent-text);
		padding: 0.35rem 0.65rem;
		font-size: 0.78rem;
		font-weight: 600;
		cursor: pointer;
		transition: background 0.15s;
	}

	.detail-toggle:hover {
		background: var(--rsa-accent-strong);
	}

	.detail-group h4 {
		margin: 0 0 0.2rem 0;
		font-size: 0.75rem;
		text-transform: uppercase;
		letter-spacing: 0.03em;
		color: var(--rsa-text-muted);
	}

	.detail-group ul {
		margin: 0;
		padding-left: 1.1rem;
	}
</style>
