import type { DungeonGroup, Step } from './types';

/**
 * Regroupe les étapes de la route par donjon. Un même donjon peut être
 * demandé par plusieurs étapes éloignées dans la route (ex: Académie des
 * Gobs à l'étape 10 ET à l'étape 57) : le but de cette vue est de le
 * signaler pour ne pas refaire un donjon déjà clear.
 */
export function buildDungeonGroups(steps: Step[]): DungeonGroup[] {
	const groups = new Map<string, DungeonGroup>();

	for (const step of steps) {
		for (const dungeon of step.dungeons) {
			const key = dungeon.path ?? dungeon.name;
			let group = groups.get(key);
			if (!group) {
				group = { key, name: dungeon.name, path: dungeon.path, steps: [] };
				groups.set(key, group);
			}
			group.steps.push({ id: step.id, title: step.title });
		}
	}

	return Array.from(groups.values()).sort((a, b) => {
		if (b.steps.length !== a.steps.length) return b.steps.length - a.steps.length;
		return a.steps[0].id - b.steps[0].id;
	});
}
