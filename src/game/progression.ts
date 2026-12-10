import {
	REQUIRED_GAMES,
	type GameResults,
	type LessonStars,
} from "../models/game";
import type { Lesson } from "../models/lesson";
import { isLessonCompleted, type LessonProgress } from "../models/user";
import { getGameAccuracy, getStarsForAccuracy, getTimedStars } from "./scoring";

export function getLessonGrade(games: GameResults, previous?: LessonProgress) {
	const allRequiredFinished = REQUIRED_GAMES.every(
		(game) => games[game] !== undefined,
	);
	const accuracies = REQUIRED_GAMES.flatMap((game) => {
		const result = games[game];
		if (!result) return [];
		if (result.gameType !== game)
			throw new Error("Game result key mismatch.");
		const accuracy = getGameAccuracy(result);
		return accuracy === null ? [] : [accuracy];
	});
	const accuracy = allRequiredFinished
		? accuracies.reduce((sum, value) => sum + value, 0) / accuracies.length
		: null;
	const earnedStars = accuracy === null ? 0 : getStarsForAccuracy(accuracy);
	const previousStars = previous?.stars ?? 0;
	const stars = previousStars > earnedStars ? previousStars : earnedStars;
	return {
		isComplete: stars > 0,
		allRequiredFinished,
		accuracy,
		stars,
		newlyCompleted: previousStars === 0 && stars > 0,
	};
}

// Zvezde izziva na čas so bonus in ne vplivajo na oceno lekcije.
export function getTimedChallengeStars(
	record: number | undefined,
): LessonStars | null {
	return record === undefined ? null : getTimedStars(record);
}

type LessonAvailability = "locked" | "current" | "done";

export function getLessonProgression(
	lessons: readonly Lesson[],
	progress: Readonly<Record<string, LessonProgress>>,
) {
	const ordered = [...lessons].sort(
		(a, b) => a.level - b.level || a.order - b.order,
	);
	return ordered.map((lesson, index) => {
		let status: LessonAvailability = "locked";
		if (isLessonCompleted(progress[lesson.id])) {
			status = "done";
		} else if (
			index === 0 ||
			isLessonCompleted(progress[ordered[index - 1].id])
		) {
			status = "current";
		}
		return { lesson, status };
	});
}

export function getLessonAvailability(
	lessons: readonly Lesson[],
	progress: Readonly<Record<string, LessonProgress>>,
	lessonId: string,
): LessonAvailability {
	return (
		getLessonProgression(lessons, progress).find(
			(entry) => entry.lesson.id === lessonId,
		)?.status ?? "locked"
	);
}
