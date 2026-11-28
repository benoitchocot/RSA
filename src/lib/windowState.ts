import { getCurrentWindow, PhysicalPosition, PhysicalSize } from '@tauri-apps/api/window';
import { loadWindowState, saveWindowState } from './persistence';

const SAVE_DEBOUNCE_MS = 400;

/**
 * Restaure la position/taille de fenêtre sauvegardée et observe les
 * déplacements/redimensionnements pour les persister. Retourne une
 * fonction de nettoyage à appeler à la destruction du composant.
 */
export async function initWindowState(): Promise<() => void> {
	const appWindow = getCurrentWindow();

	const saved = await loadWindowState();
	if (saved) {
		await appWindow.setPosition(new PhysicalPosition(saved.x, saved.y));
		await appWindow.setSize(new PhysicalSize(saved.width, saved.height));
	}

	let timer: ReturnType<typeof setTimeout> | undefined;
	function scheduleSave() {
		if (timer) clearTimeout(timer);
		timer = setTimeout(async () => {
			const [position, size] = await Promise.all([
				appWindow.outerPosition(),
				appWindow.outerSize()
			]);
			await saveWindowState({
				x: position.x,
				y: position.y,
				width: size.width,
				height: size.height
			});
		}, SAVE_DEBOUNCE_MS);
	}

	const unlistenMove = await appWindow.onMoved(() => scheduleSave());
	const unlistenResize = await appWindow.onResized(() => scheduleSave());

	return () => {
		if (timer) clearTimeout(timer);
		unlistenMove();
		unlistenResize();
	};
}
