import type { Lesson, LevelId } from "../models/lesson";
import type { LessonProgress } from "../models/user";
import { getLessonProgression } from "./progression";

export type LessonStatus = "locked" | "current" | "done";

export interface LessonEntry {
	lesson: Lesson;
	status: LessonStatus;
	stars: number;
}

export interface LevelSummary {
	level: LevelId;
	lessons: LessonEntry[];
	done: number;
	stars: number;
	maxStars: number;
}

export function getLevelSummaries(
	lessons: readonly Lesson[],
	progress: Readonly<Record<string, LessonProgress>>,
): LevelSummary[] {
	const summaries = new Map<LevelId, LevelSummary>();
	for (const { lesson, status } of getLessonProgression(lessons, progress)) {
		let summary = summaries.get(lesson.level);
		if (!summary) {
			summary = {
				level: lesson.level,
				lessons: [],
				done: 0,
				stars: 0,
				maxStars: 0,
			};
			summaries.set(lesson.level, summary);
		}
		const stars = progress[lesson.id]?.stars ?? 0;
		summary.lessons.push({ lesson, status, stars });
		summary.maxStars += 3;
		summary.stars += stars;
		if (status === "done") summary.done++;
	}
	return [...summaries.values()];
}

// Povprečna natančnost prvih poskusov v vseh odigranih igrah (brez spomina)
export function getAverageAccuracy(
	progress: Readonly<Record<string, LessonProgress>>,
): number | null {
	let correct = 0;
	let total = 0;
	for (const entry of Object.values(progress)) {
		for (const game of Object.values(entry.games ?? {})) {
			if (game.firstTryCorrect === null) continue;
			correct += game.firstTryCorrect;
			total += game.totalItems;
		}
	}
	return total > 0 ? correct / total : null;
}
