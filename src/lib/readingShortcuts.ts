import { register, unregisterAll } from '@tauri-apps/plugin-global-shortcut';

// Raccourcis globaux : actifs même quand c'est la fenêtre Dofus qui a le
// focus, puisque le but du mode lecture est de ne jamais avoir à cliquer sur
// l'overlay pour tourner les pages pendant qu'on joue. PageUp/PageDown/
// Insert/Delete ne sont ni des raccourcis par défaut de Cinnamon, ni des
// touches habituellement utilisées par Dofus (contrairement à Ctrl+Alt+Flèches,
// qui change de bureau virtuel sous Cinnamon, ou Alt+Espace, qui ouvre le menu
// de fenêtre). À ajuster ici si jamais ça entre en conflit en jeu.
export const READING_SHORTCUTS = {
	previous: 'PageUp',
	next: 'PageDown',
	markDoneAndNext: 'Insert',
	exit: 'Delete'
} as const;

export interface ReadingShortcutHandlers {
	onPrevious: () => void;
	onNext: () => void;
	onMarkDoneAndNext: () => void;
	onExit: () => void;
}

export async function enableReadingShortcuts(handlers: ReadingShortcutHandlers): Promise<void> {
	// Par précaution, on désenregistre d'abord : un rechargement HMR ou un
	// arrêt brutal de l'app peut laisser un raccourci "fantôme" enregistré
	// côté OS (vécu : `register()` rejetait alors avec une erreur "already
	// registered"). Chaque raccourci est ensuite enregistré indépendamment
	// — avant ce correctif, les 4 étaient `await`és en séquence, donc un
	// seul échec cassait silencieusement les 3 suivants.
	await disableReadingShortcuts();

	const bindings: [string, (e: { state: string }) => void][] = [
		[READING_SHORTCUTS.previous, (e) => { if (e.state === 'Pressed') handlers.onPrevious(); }],
		[READING_SHORTCUTS.next, (e) => { if (e.state === 'Pressed') handlers.onNext(); }],
		[
			READING_SHORTCUTS.markDoneAndNext,
			(e) => { if (e.state === 'Pressed') handlers.onMarkDoneAndNext(); }
		],
		[READING_SHORTCUTS.exit, (e) => { if (e.state === 'Pressed') handlers.onExit(); }]
	];

	for (const [shortcut, callback] of bindings) {
		try {
			await register(shortcut, callback);
		} catch (err) {
			console.error(`[RSA] Échec d'enregistrement du raccourci ${shortcut}`, err);
		}
	}
}

export async function disableReadingShortcuts(): Promise<void> {
	try {
		await unregisterAll();
	} catch (err) {
		console.error('[RSA] Échec de désenregistrement des raccourcis', err);
	}
}
