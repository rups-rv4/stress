import type { LearningLevel } from "../models/user";
import { plural } from "../utils/plural";

export interface LearningLevelOption {
	id: LearningLevel;
	title: string;
	description: string;
}

export interface DailyGoalOption {
	activities: number;
	title: string;
	minutes: number;
}

// Na izbiro sta samo ravni za srednjo šolo
export const LEARNING_LEVELS: LearningLevelOption[] = [
	{
		id: "B1",
		title: "Srednja raven",
		description:
			"Razumeš glavne misli o znanih temah in se znajdeš v vsakdanjih pogovorih.",
	},
	{
		id: "B2",
		title: "Višja srednja raven",
		description:
			"Razumeš zahtevnejša besedila in tekoče govoriš o širšem naboru tem.",
	},
];

// Vrednosti activities morajo biti usklajene s firestore.rules
export const DAILY_GOALS: DailyGoalOption[] = [
	{ activities: 2, title: "Sproščeno", minutes: 5 },
	{ activities: 4, title: "Redno", minutes: 10 },
	{ activities: 8, title: "Zavzeto", minutes: 20 },
];

export function isLearningLevel(value: unknown): value is LearningLevel {
	return LEARNING_LEVELS.some((level) => level.id === value);
}

export function isDailyGoal(value: unknown): value is number {
	return DAILY_GOALS.some((goal) => goal.activities === value);
}

export function getLearningLevel(id: LearningLevel | null) {
	return LEARNING_LEVELS.find((level) => level.id === id);
}

export function getDailyGoal(activities: number | null) {
	return DAILY_GOALS.find((goal) => goal.activities === activities);
}

export function formatDailyGoal(activities: number): string {
	return plural(activities, [
		"aktivnost",
		"aktivnosti",
		"aktivnosti",
		"aktivnosti",
	]);
}
