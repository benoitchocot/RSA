<script lang="ts">
	import { openUrl } from '@tauri-apps/plugin-opener';
	import { writeText } from '@tauri-apps/plugin-clipboard-manager';
	import { READING_SHORTCUTS } from '$lib/readingShortcuts';
	import type { DetailedRouteStep } from '$lib/types';

	let {
		detail,
		done,
		ontoggle,
		index,
		onindexchange,
		onexit
	}: {
		detail: DetailedRouteStep;
		done: Record<string, boolean>;
		ontoggle: (key: string) => void;
		index: number;
		onindexchange: (i: number) => void;
		onexit: () => void;
	} = $props();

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
		onindexchange(i);
	}

	function markDoneAndNext() {
		const key = microKey(current.order);
		const wasDone = done[key];
		ontoggle(key);
		if (!wasDone && index < total - 1) {
			onindexchange(index + 1);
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

	// Lignes de checklist "X maps à/en droite/gauche/haut/bas" : un déplacement,
	// rien à cliquer/copier en jeu pour ça.
	const MOVE_RE = /^\d+\s+maps?\s+(à|a|en)\s+/i;
	// "Zaap de X", "Zaapi vers X", "Zaap du X" ... -> on ne copie que le nom du zaap,
	// c'est ce qui se colle dans le champ de recherche de la fenêtre de zaap en jeu.
	const ZAAP_RE = /^zaapi?\s+(?:de\s+|du\s+|des\s+|vers\s+)?(.+)$/i;
	// "30 Ambre", "6 Ambre d'Abraknyde" ... -> on ne copie que le nom de l'objet,
	// c'est ce qui se colle dans la recherche de l'Hôtel de vente.
	const QTY_RE = /^\d+\s+(.+)$/;

	function extractCopyValue(item: string): string | null {
		const trimmed = item.trim();
		if (MOVE_RE.test(trimmed)) return null;
		const zaapMatch = trimmed.match(ZAAP_RE);
		if (zaapMatch) return zaapMatch[1].trim();
		const qtyMatch = trimmed.match(QTY_RE);
		if (qtyMatch) return qtyMatch[1].trim();
		return trimmed;
	}

	// Le texte brut du guide répète souvent, paragraphe par paragraphe, les
	// mêmes objets/zaaps que la checklist (ex: "30\nAmbre" dans le texte =
	// "30 \nAmbre" dans la checklist) : plutôt que de deviner au cas par cas
	// dans la prose libre (trop fragile sur ~90 fichiers aux extractions
	// hétérogènes), on ne rend cliquable dans le texte que ce qui correspond
	// EXACTEMENT (une fois les espaces normalisés) à une entrée déjà validée
	// de la checklist — pas de faux positif sur une phrase narrative.
	const textParagraphs = $derived(current.text.split(/\n{2,}/));

	function normalize(s: string): string {
		return s.trim().replace(/\s+/g, ' ');
	}

	function findChecklistMatch(paragraph: string): { i: number; item: string } | null {
		const norm = normalize(paragraph);
		const i = current.checklist.findIndex((item) => normalize(item) === norm);
		return i === -1 ? null : { i, item: current.checklist[i] };
	}

	function textItemKey(order: number, paragraphIndex: number): string {
		return `text-item:${detail.routeStepId}:${order}:${paragraphIndex}`;
	}

	// Ganymede distingue par la couleur, dans son propre guide : "jaune" pour
	// les PNJ et informations importantes, "bleu" pour les directions/lieux
	// (texte vu tel quel dans [GP1] Incarnam Astrub, étape 1). Notre extraction
	// ne capture que le texte brut (cf. CLAUDE.md), donc on retrouve ces deux
	// catégories par motif plutôt que par la mise en forme d'origine, sur les
	// paragraphes qui ne sont pas déjà des items cliquables.
	const HIGHLIGHT_RE =
		/(?<npcverb>[Rr]eparlez|[Pp]arlez)\s+(?<npcprep>à|avec)\s+(?<npcname>[A-ZÀ-ÖØ-Þ][\wÀ-ÖØ-öø-ÿ'’-]*(?:\s+[A-ZÀ-ÖØ-Þ][\wÀ-ÖØ-öø-ÿ'’-]*)*)|(?<move>\d+\s+maps?\s+(?:à|a|en)\s+(?:droite|gauche|haut|bas))|(?<coords>\[-?\d+,\s*-?\d+\])|(?<zaap>[Zz]aapi?\s+(?:de|du|des|vers)\s+[^.,:;\n]+)/g;

	function highlightTokens(text: string): { text: string; cls: string | null }[] {
		const tokens: { text: string; cls: string | null }[] = [];
		let lastIndex = 0;
		for (const m of text.matchAll(HIGHLIGHT_RE)) {
			const start = m.index ?? 0;
			if (start > lastIndex) tokens.push({ text: text.slice(lastIndex, start), cls: null });
			if (m.groups?.npcname) {
				tokens.push({ text: `${m.groups.npcverb} ${m.groups.npcprep} `, cls: null });
				tokens.push({ text: m.groups.npcname, cls: 'hl-npc' });
			} else {
				tokens.push({ text: m[0], cls: 'hl-move' });
			}
			lastIndex = start + m[0].length;
		}
		if (lastIndex < text.length) tokens.push({ text: text.slice(lastIndex), cls: null });
		return tokens;
	}

	// Filet de sécurité pour les fichiers qui n'ont PAS de checklist du tout
	// (`checklist: []`, cf. ROADMAP — fait pour limiter le volume sur
	// certains guides) : Ganymede liste ses listes de ressources comme
	// "<quantité>\n<nom>" (parfois suivi d'une note entre parenthèses sur sa
	// propre ligne), motif reconnaissable directement dans le texte sans
	// jamais toucher à une phrase narrative — seul ce motif explicite (plus
	// zaap/quantité sur une ligne isolée) rend un paragraphe cliquable ici,
	// pas de "sinon on accepte tout" comme pour les items de checklist déjà
	// vérifiés à la main.
	function classifyParagraph(
		paragraph: string,
		paragraphIndex: number
	): { key: string; copyValue: string } | null {
		const lines = paragraph.split('\n');
		if (lines.length >= 2 && /^\d+$/.test(lines[0].trim())) {
			const name = lines[1].trim();
			if (name) return { key: textItemKey(current.order, paragraphIndex), copyValue: name };
			return null;
		}
		if (lines.length === 1) {
			const trimmed = paragraph.trim();
			if (MOVE_RE.test(trimmed)) return null;
			const zaapMatch = trimmed.match(ZAAP_RE);
			if (zaapMatch) {
				return { key: textItemKey(current.order, paragraphIndex), copyValue: zaapMatch[1].trim() };
			}
			const qtyMatch = trimmed.match(QTY_RE);
			if (qtyMatch) {
				return { key: textItemKey(current.order, paragraphIndex), copyValue: qtyMatch[1].trim() };
			}
		}
		return null;
	}

	// Les items déjà affichés cliquables dans le flux du texte ne sont pas
	// redondés dans la checklist ci-dessous : celle-ci ne montre que ce qui
	// n'a pas pu être retrouvé dans `text` (formats hétérogènes selon les
	// fichiers, cf. ROADMAP).
	const matchedChecklistIndices = $derived(
		new Set(
			textParagraphs
				.map((p) => findChecklistMatch(p)?.i)
				.filter((i): i is number => i !== undefined)
		)
	);
	const remainingChecklist = $derived(
		current.checklist
			.map((item, i) => ({ item, i }))
			.filter(({ i }) => !matchedChecklistIndices.has(i))
	);
</script>

<div class="detailed">
	<div class="step-header">
		<button class="back" type="button" onclick={onexit} title="Retour à la liste">← Retour</button>
		<span class="step-badge">{index + 1}</span>
		<h3 class="step-heading">Étape {index + 1}</h3>
		<span class="step-pct">{Math.round(((index + 1) / total) * 100)} %</span>
	</div>

	<div class="progress-bar">
		<div class="progress-fill" style={`width:${((index + 1) / total) * 100}%`}></div>
	</div>

	<div class="divider"><span>✦</span></div>

	<div class="card">
		<div class="meta-row">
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

		{#if sourceChanged}
			<p class="source-change">↳ La suite vient d'un autre guide : {currentSource.name}</p>
		{/if}

		<div class="text-flow">
			{#each textParagraphs as paragraph, pi}
				{@const match = findChecklistMatch(paragraph)}
				{@const resolved = match
					? { key: checklistKey(current.order, match.i), copyValue: extractCopyValue(match.item) }
					: classifyParagraph(paragraph, pi)}
				{#if resolved}
					{@const key = resolved.key}
					{@const copyValue = resolved.copyValue}
					<div class="text-item">
						<button class="checkbox" type="button" onclick={() => ontoggle(key)}>
							{done[key] ? '✓' : ''}
						</button>
						{#if copyValue}
							<button
								class="item-text copyable"
								type="button"
								title="Cliquer pour copier (zaap/objet à coller en jeu)"
								onclick={() => copyToClipboard(copyValue)}
							>
								<span class:done={done[key]}>{paragraph}</span>
								<span class="copy-hint">{copiedText === copyValue ? 'Copié !' : '⧉'}</span>
							</button>
						{:else}
							<span class="item-text" class:done={done[key]}>{paragraph}</span>
						{/if}
					</div>
				{:else}
					<p class="text-paragraph">
						{#each highlightTokens(paragraph) as token}
							{#if token.cls}<span class={token.cls}>{token.text}</span>{:else}{token.text}{/if}
						{/each}
					</p>
				{/if}
			{/each}
		</div>

		{#if remainingChecklist.length}
			<ul class="checklist">
				{#each remainingChecklist as { item, i }}
					{@const key = checklistKey(current.order, i)}
					{@const copyValue = extractCopyValue(item)}
					<li>
						<button class="checkbox" type="button" onclick={() => ontoggle(key)}>
							{done[key] ? '✓' : ''}
						</button>
						{#if copyValue}
							<button
								class="item-text copyable"
								type="button"
								title="Cliquer pour copier (zaap/objet à coller en jeu)"
								onclick={() => copyToClipboard(copyValue)}
							>
								<span class:done={done[key]}>{item}</span>
								<span class="copy-hint">{copiedText === copyValue ? 'Copié !' : '⧉'}</span>
							</button>
						{:else}
							<span class="item-text" class:done={done[key]}>{item}</span>
						{/if}
					</li>
				{/each}
			</ul>
		{/if}
	</div>

	<div class="step-nav">
		<button class="ghost" onclick={() => goTo(index - 1)} disabled={index === 0}
			>← Précédente</button
		>
		<button
			class="done-toggle"
			class:is-done={done[microKey(current.order)]}
			onclick={markDoneAndNext}
		>
			{done[microKey(current.order)] ? '✓ Fait' : 'Marquer fait et suivant'}
		</button>
		<button class="ghost" onclick={() => goTo(index + 1)} disabled={index === total - 1}
			>Suivante →</button
		>
	</div>

	<p class="shortcuts-hint">
		⌨ {READING_SHORTCUTS.previous} / {READING_SHORTCUTS.next} : page précédente/suivante ·
		{READING_SHORTCUTS.markDoneAndNext} : marquer fait et suivant ·
		{READING_SHORTCUTS.exit} : retour à la liste
	</p>

	<p class="source">
		Source : {currentSource.name} — rédigé par {currentSource.author} ·
		<button class="link" onclick={openSource}>voir sur Ganymede</button>
	</p>
</div>

<style>
	.detailed {
		display: flex;
		flex-direction: column;
		gap: 0.55rem;
		padding: 0.7rem 0.6rem;
		background: rgba(217, 165, 63, 0.05);
		border: 1px solid var(--rsa-border);
		border-radius: 10px;
	}

	.step-header {
		display: flex;
		align-items: center;
		gap: 0.5rem;
	}

	.back {
		flex: 0 0 auto;
		background: transparent;
		border: 1px solid var(--rsa-border-strong);
		border-radius: 6px;
		color: var(--rsa-text-muted);
		font-size: 0.75rem;
		padding: 0.25rem 0.5rem;
		cursor: pointer;
	}

	.back:hover {
		color: var(--rsa-text);
		border-color: var(--rsa-accent);
	}

	.step-badge {
		flex: 0 0 auto;
		display: flex;
		align-items: center;
		justify-content: center;
		width: 1.6rem;
		height: 1.6rem;
		border-radius: 50%;
		background: var(--rsa-accent);
		color: var(--rsa-accent-text);
		font-size: 0.78rem;
		font-weight: 700;
		font-variant-numeric: tabular-nums;
	}

	.step-heading {
		flex: 1 1 auto;
		margin: 0;
		font-size: 0.95rem;
		font-weight: 700;
		color: var(--rsa-text);
	}

	.step-pct {
		flex: 0 0 auto;
		font-size: 0.75rem;
		font-variant-numeric: tabular-nums;
		color: var(--rsa-text-muted);
	}

	.progress-bar {
		height: 4px;
		border-radius: 2px;
		background: rgba(241, 231, 214, 0.1);
		overflow: hidden;
	}

	.progress-fill {
		height: 100%;
		background: var(--rsa-accent);
		transition: width 0.15s;
	}

	.divider {
		display: flex;
		align-items: center;
		justify-content: center;
		height: 0;
		border-top: 1px solid var(--rsa-border);
		position: relative;
	}

	.divider span {
		position: absolute;
		top: -0.55rem;
		background: var(--rsa-bg-elevated);
		padding: 0 0.4rem;
		color: var(--rsa-accent);
		font-size: 0.7rem;
	}

	.card {
		display: flex;
		flex-direction: column;
		gap: 0.5rem;
		background: var(--rsa-bg-card);
		border: 1px solid var(--rsa-border);
		border-radius: 8px;
		padding: 0.65rem 0.7rem;
	}

	.meta-row {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.badge {
		font-size: 0.7rem;
		padding: 0.1rem 0.45rem;
		border-radius: 999px;
		white-space: nowrap;
		border: none;
		color: inherit;
		font-family: inherit;
	}

	.badge.zone {
		background: rgba(127, 180, 232, 0.2);
		color: var(--rsa-blue);
	}

	.badge.coords {
		background: rgba(217, 165, 63, 0.22);
		color: var(--rsa-accent-strong);
		cursor: pointer;
		font-weight: 600;
	}

	.badge.coords:hover {
		background: rgba(217, 165, 63, 0.4);
	}

	.step-nav {
		display: flex;
		gap: 0.35rem;
	}

	.step-nav button {
		flex: 1 1 auto;
		border-radius: 6px;
		padding: 0.35rem 0.4rem;
		font-size: 0.78rem;
		cursor: pointer;
	}

	.step-nav button.ghost {
		background: transparent;
		border: 1px solid var(--rsa-border-strong);
		color: var(--rsa-text-muted);
	}

	.step-nav button.ghost:hover:not(:disabled) {
		color: var(--rsa-text);
		border-color: var(--rsa-accent);
	}

	.step-nav button:disabled {
		opacity: 0.3;
		cursor: default;
	}

	.done-toggle {
		flex: 1.4 1 auto;
		font-weight: 700;
		background: var(--rsa-accent);
		border: none;
		color: var(--rsa-accent-text);
	}

	.done-toggle:hover {
		background: var(--rsa-accent-strong);
	}

	.done-toggle.is-done {
		background: rgba(127, 207, 143, 0.22);
		color: var(--rsa-green);
	}

	.text-flow {
		display: flex;
		flex-direction: column;
		gap: 0.7rem;
	}

	.text-paragraph {
		margin: 0;
		font-size: 0.88rem;
		white-space: pre-wrap;
		line-height: 1.45;
	}

	.hl-npc {
		color: var(--rsa-accent-strong);
		font-weight: 700;
	}

	.hl-move {
		color: var(--rsa-blue);
		font-weight: 600;
	}

	.text-item {
		display: flex;
		align-items: center;
		gap: 0.4rem;
		font-size: 0.88rem;
	}

	.checklist {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: 0.25rem;
	}

	.checklist li {
		display: flex;
		align-items: center;
		gap: 0.4rem;
	}

	.item-text {
		display: flex;
		align-items: center;
		gap: 0.35rem;
		font-size: inherit;
		font-family: inherit;
		color: inherit;
		text-align: left;
	}

	button.item-text {
		background: transparent;
		border: none;
		padding: 0;
		cursor: pointer;
	}

	button.item-text:hover span:not(.copy-hint) {
		color: var(--rsa-accent-strong);
		text-decoration: underline;
	}

	.copy-hint {
		flex: 0 0 auto;
		font-size: 0.68rem;
		color: var(--rsa-text-faint);
	}

	button.item-text:hover .copy-hint {
		color: var(--rsa-accent);
	}

	.checklist .checkbox,
	.text-item .checkbox {
		flex: 0 0 auto;
		width: 1.2rem;
		height: 1.2rem;
		border-radius: 4px;
		border: 1px solid var(--rsa-border-strong);
		background: transparent;
		color: var(--rsa-green);
		font-weight: bold;
		cursor: pointer;
		padding: 0;
		font-size: 0.7rem;
	}

	.checklist .checkbox:hover,
	.text-item .checkbox:hover {
		border-color: var(--rsa-accent);
	}

	.checklist span.done,
	.text-item span.done {
		opacity: 0.5;
		text-decoration: line-through;
	}

	.shortcuts-hint {
		margin: 0;
		font-size: 0.68rem;
		text-align: center;
		color: var(--rsa-text-faint);
		font-variant-numeric: tabular-nums;
	}

	.source {
		margin: 0;
		font-size: 0.72rem;
		color: var(--rsa-text-faint);
	}

	.source-change {
		margin: 0;
		font-size: 0.75rem;
		padding: 0.3rem 0.5rem;
		border-radius: 6px;
		background: rgba(225, 127, 184, 0.12);
		border: 1px solid rgba(225, 127, 184, 0.3);
		color: var(--rsa-pink);
	}

	.source .link {
		background: none;
		border: none;
		padding: 0;
		color: var(--rsa-blue);
		cursor: pointer;
		font-size: inherit;
		text-decoration: underline;
	}
</style>
