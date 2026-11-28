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
	// clé = `${category}:${id}` (ex: "route:12") ou `dungeon:${path}` pour
	// le suivi indépendant des donjons partagés entre étapes
	done: Record<string, boolean>;
}

export interface DungeonGroup {
	key: string;
	name: string;
	path: string | null;
	steps: { id: number; title: string }[];
}

export function dungeonKey(pathOrName: string): string {
	return `dungeon:${pathOrName}`;
}

export interface MicroStep {
	order: number;
	ganymedeStepNumber: number;
	coords: string | null;
	zone: string | null;
	/** Index dans `DetailedRouteStep.sourceGuides` : une étape de route peut
	 * enchaîner plusieurs guides Ganymede (ex: Sidimote = GP16 puis GP22). */
	sourceGuideIndex: number;
	text: string;
	checklist: string[];
}

export interface SourceGuide {
	name: string;
	url: string;
	author: string;
}

export interface DetailedRouteStep {
	routeStepId: number;
	sourceGuides: SourceGuide[];
	microSteps: MicroStep[];
}
