<script lang="ts">
	import type { DungeonGroup } from '$lib/types';
	import { dungeonKey } from '$lib/types';

	let {
		groups,
		done,
		ontoggle
	}: {
		groups: DungeonGroup[];
		done: Record<string, boolean>;
		ontoggle: (key: string) => void;
	} = $props();
</script>

<p class="hint">
	Les donjons marqués <span class="badge shared">partagé</span> servent à plusieurs étapes de la
	route : une fois fait, pas besoin de le refaire plus tard.
</p>

<ul class="steps">
	{#each groups as group (group.key)}
		{@const key = dungeonKey(group.key)}
		{@const isDone = done[key] ?? false}
		<li class="step" class:done={isDone}>
			<div class="step-row">
				<button
					class="checkbox"
					type="button"
					aria-label={`${group.name} déjà fait`}
					onclick={() => ontoggle(key)}
				>
					{isDone ? '✓' : ''}
				</button>
				<div class="step-main">
					<span class="step-title">{group.name}</span>
					{#if group.steps.length > 1}
						<span class="badge shared">partagé × {group.steps.length}</span>
					{/if}
				</div>
			</div>
			<div class="step-details">
				<div class="detail-group">
					<h4>Utilisé par</h4>
					<ul>
						{#each group.steps as s}
							<li>Étape {s.id} — {s.title}</li>
						{/each}
					</ul>
				</div>
			</div>
		</li>
	{/each}
</ul>

<style>
	.hint {
		font-size: 0.8rem;
		opacity: 0.7;
		margin: 0 0 0.5rem 0;
	}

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
		background: rgba(255, 255, 255, 0.04);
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
		border: 1px solid rgba(255, 255, 255, 0.3);
		background: transparent;
		color: #6ee7a0;
		font-weight: bold;
		cursor: pointer;
		padding: 0;
	}

	.step-main {
		flex: 1 1 auto;
		min-width: 0;
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.step-title {
		font-weight: 600;
	}

	.badge {
		font-size: 0.7rem;
		padding: 0.1rem 0.4rem;
		border-radius: 999px;
		background: rgba(255, 255, 255, 0.1);
		white-space: nowrap;
	}

	.badge.shared {
		background: rgba(110, 170, 255, 0.25);
	}

	.step-details {
		padding: 0 0.5rem 0.6rem 2.4rem;
		font-size: 0.85rem;
	}

	.detail-group h4 {
		margin: 0 0 0.2rem 0;
		font-size: 0.75rem;
		text-transform: uppercase;
		opacity: 0.6;
	}

	.detail-group ul {
		margin: 0;
		padding-left: 1.1rem;
	}
</style>
