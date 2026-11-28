import { load, type Store } from '@tauri-apps/plugin-store';
import type { ProgressState } from './types';

const STORE_FILE = 'progress.json';
const KEY = 'progress';

let storePromise: Promise<Store> | null = null;

function getStore(): Promise<Store> {
	if (!storePromise) {
		storePromise = load(STORE_FILE, { autoSave: true });
	}
	return storePromise;
}

export async function loadProgress(): Promise<ProgressState> {
	const store = await getStore();
	const saved = await store.get<ProgressState>(KEY);
	return saved ?? { done: {} };
}

export async function saveProgress(state: ProgressState): Promise<void> {
	const store = await getStore();
	await store.set(KEY, state);
}
