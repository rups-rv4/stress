import type { GameResult, LessonStars } from "../models/game";

export function getGameAccuracy(result: GameResult): number | null {
	if (!Number.isInteger(result.totalItems) || result.totalItems <= 0) {
		throw new Error("A finished game must contain items.");
	}
	if (result.gameType === "memory") return null;
	if (
		!Number.isInteger(result.firstTryCorrect) ||
		result.firstTryCorrect < 0 ||
		result.firstTryCorrect > result.totalItems
	) {
		throw new Error("Invalid first-try count.");
	}
	return result.firstTryCorrect / result.totalItems;
}

export function getStarsForAccuracy(accuracy: number): LessonStars {
	if (!Number.isFinite(accuracy) || accuracy < 0 || accuracy > 1) {
		throw new Error("Accuracy must be between zero and one.");
	}
	if (accuracy >= 0.9 - Number.EPSILON) return 3;
	if (accuracy >= 0.7 - Number.EPSILON) return 2;
	return 1;
}

// Izziv na čas nima odstotka uspešnosti, ampak število pravilnih odgovorov.
const TIMED_TWO_STAR_SCORE = 10;
const TIMED_THREE_STAR_SCORE = 20;

export function getTimedStars(score: number): LessonStars {
	if (!Number.isSafeInteger(score) || score < 0) {
		throw new Error("Timed score must be a nonnegative integer.");
	}
	if (score >= TIMED_THREE_STAR_SCORE) return 3;
	if (score >= TIMED_TWO_STAR_SCORE) return 2;
	return 1;
}

// Derive display stars from a finished attempt or saved best result.
// Memory has no accuracy grade and must not display stars.
export function getGameStars(result: GameResult): LessonStars | null {
	if (result.gameType === "timed") {
		return getTimedStars(result.firstTryCorrect);
	}
	const accuracy = getGameAccuracy(result);
	return accuracy === null ? null : getStarsForAccuracy(accuracy);
}

export function getBestGameResult(
	previous: GameResult | undefined,
	attempt: GameResult,
): GameResult {
	if (!previous) return attempt;
	if (previous.gameType !== attempt.gameType) {
		throw new Error("Cannot compare different games.");
	}
	// Pri izzivu na čas šteje rekord, ne odstotek vseh poskusov.
	if (attempt.gameType === "timed" && previous.gameType === "timed") {
		return attempt.firstTryCorrect > previous.firstTryCorrect
			? attempt
			: previous;
	}
	const accuracy = getGameAccuracy(attempt);
	const previousAccuracy = getGameAccuracy(previous);
	return accuracy !== null &&
		previousAccuracy !== null &&
		accuracy > previousAccuracy
		? attempt
		: previous;
}
