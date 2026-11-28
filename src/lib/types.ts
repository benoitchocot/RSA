export interface DungeonRef {
	name: string;
	path: string | null;
}

export interface Step {
	id: number;
	title: string;
	zone: string | null;
	quest_count: number | null;
	dungeon_count: number | null;
	dungeons: DungeonRef[];
	tags: string[];
	notes: string[];
	related_quests: string[];
	related_achievements: string[];
}

export interface PreparationOption {
	label: string;
	items: string[];
}

export interface PreparationItem {
	id: number;
	title: string;
	notes: string[];
	options: PreparationOption[];
}

export type StepCategory = 'route' | 'preparation';

export interface ProgressState {
	// clé = `${category}:${id}`, valeur = terminé ou non
	done: Record<string, boolean>;
}
