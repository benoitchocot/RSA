<script lang="ts">
	import type { PreparationItem } from '$lib/types';

	let {
		items,
		done,
		ontoggle
	}: {
		items: PreparationItem[];
		done: Record<string, boolean>;
		ontoggle: (key: string) => void;
	} = $props();

	function keyOf(item: PreparationItem): string {
		return `preparation:${item.id}`;
	}
</script>

<ul class="steps">
	{#each items as item (item.id)}
		{@const key = keyOf(item)}
		{@const isDone = done[key] ?? false}
		<li class="step" class:done={isDone}>
			<div class="step-row">
				<button
					class="checkbox"
					type="button"
					aria-label={`${item.title} terminé`}
					onclick={() => ontoggle(key)}
				>
					{isDone ? '✓' : ''}
				</button>
				<div class="step-main">
					<span class="step-title">{item.title}</span>
				</div>
			</div>

			{#if item.notes.length || item.options.length}
				<div class="step-details">
					{#each item.notes as note}
						<p class="note">{note}</p>
					{/each}
					{#each item.options as option}
						<div class="detail-group">
							<h4>{option.label}</h4>
							<ul>
								{#each option.items as entry}
									<li>{entry}</li>
								{/each}
							</ul>
						</div>
					{/each}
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
		min-width: 0;
	}

	.step-title {
		font-weight: 600;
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
