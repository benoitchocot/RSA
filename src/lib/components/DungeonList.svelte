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
		color: var(--rsa-text-muted);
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
		background: rgba(241, 231, 214, 0.1);
		white-space: nowrap;
	}

	.badge.shared {
		background: rgba(127, 207, 143, 0.2);
		color: var(--rsa-green);
	}

	.step-details {
		padding: 0 0.5rem 0.6rem 2.4rem;
		font-size: 0.85rem;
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
