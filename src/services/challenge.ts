import {
	collection,
	doc,
	getDocsFromServer,
	runTransaction,
	type Firestore,
} from "firebase/firestore";
import { lessonsById } from "../data/lessons";
import { getGameShells } from "../game/rewards";
import { getBestGameResult, getTimedStars } from "../game/scoring";
import { isTimedRecord, isTimedScore } from "../game/timedQuiz";
import { getGameXp } from "../game/xp";
import type { GameResult, LessonStars } from "../models/game";
import { recordClassXp } from "./class";
import { getRewardUpdate } from "./progress";
import { parseGameResult } from "./progressValidation";

export interface SaveChallengeResult {
	score: number;
	best: number; // rekord po tej igri
	previousBest: number | null;
	newRecord: boolean;
	stars: LessonStars;
	shellsGained: number;
	xpGained: number;
	dailyGoalReached: boolean;
	streak: number;
	level: number;
	levelUp: boolean;
}

// Rekordi izziva na čas, shranjeni v users/{uid}/challenges/{lessonId}
export async function loadChallengeRecords(
	db: Firestore,
	userId: string,
): Promise<Record<string, number>> {
	const snapshot = await getDocsFromServer(
		collection(db, "users", userId, "challenges"),
	);
	return Object.fromEntries(
		snapshot.docs.flatMap((document) => {
			const best: unknown = document.data().best;
			return lessonsById.has(document.id) && isTimedScore(best)
				? [[document.id, best]]
				: [];
		}),
	);
}

function parseStoredTimedResult(value: unknown): GameResult | undefined {
	if (value === undefined) return undefined;
	try {
		const parsed = parseGameResult(value);
		return parsed.gameType === "timed" ? parsed : undefined;
	} catch {
		// Starejši ali poškodovani zapisi ne smejo blokirati nove igre.
		return undefined;
	}
}

export async function saveTimedQuiz(
	db: Firestore,
	userId: string,
	lessonId: string,
	result: GameResult,
	attemptId: string,
	now: Date = new Date(),
): Promise<SaveChallengeResult> {
	if (!lessonsById.has(lessonId)) throw new Error("Unknown lesson.");
	const attemptResult = parseGameResult(result);
	if (attemptResult.gameType !== "timed") {
		throw new Error("Not a timed quiz result.");
	}
	const score = attemptResult.firstTryCorrect;
	if (!isTimedScore(score)) throw new Error("Invalid score.");
	if (!attemptId || attemptId.includes("/"))
		throw new Error("Invalid attempt ID.");

	const userReference = doc(db, "users", userId);
	const challengeReference = doc(db, "users", userId, "challenges", lessonId);
	const receiptReference = doc(db, "users", userId, "attempts", attemptId);

	return runTransaction(db, async (transaction) => {
		// Ponovno shranjevanje iste igre vrne že shranjen rezultat
		const receipt = await transaction.get(receiptReference);
		if (receipt.exists()) {
			const saved = receipt.data();
			const savedResult = saved.result as
				(SaveChallengeResult & { attemptResult?: unknown }) | undefined;
			if (!savedResult) throw new Error("Invalid attempt receipt.");
			if (
				saved.lessonId !== lessonId ||
				(savedResult.attemptResult !== undefined &&
					JSON.stringify(
						parseGameResult(savedResult.attemptResult),
					) !== JSON.stringify(attemptResult))
			) {
				throw new Error("Attempt ID already used.");
			}
			return savedResult;
		}
		const userSnapshot = await transaction.get(userReference);
		const challengeSnapshot = await transaction.get(challengeReference);

		const stored: unknown = challengeSnapshot.data()?.best;
		const previousBest = isTimedScore(stored) ? stored : null;
		const previousTimed = parseStoredTimedResult(
			challengeSnapshot.data()?.result,
		);
		const previousKnownBest = Math.max(
			previousBest ?? 0,
			previousTimed?.firstTryCorrect ?? 0,
		);
		const newRecord = isTimedRecord(score, previousKnownBest);
		const best = Math.max(previousKnownBest, score);
		const bestResult = getBestGameResult(previousTimed, attemptResult);
		const stars = getTimedStars(score);
		const shellsGained = getGameShells(attemptResult, previousTimed);
		const xpGained = getGameXp(attemptResult, previousTimed);
		const reward = getRewardUpdate(
			userSnapshot.data() ?? {},
			shellsGained,
			xpGained,
			now,
		);
		await recordClassXp(
			transaction,
			db,
			userId,
			userSnapshot.data() ?? {},
			xpGained,
			now,
		);

		if (best > 0 && (previousBest === null || best > previousBest)) {
			transaction.set(challengeReference, {
				best,
				result: bestResult,
			});
		}
		transaction.set(userReference, reward.data, { merge: true });

		const savedResult: SaveChallengeResult = {
			score,
			best,
			previousBest,
			newRecord,
			stars,
			shellsGained,
			xpGained,
			dailyGoalReached: reward.dailyGoalReached,
			streak: reward.streak,
			level: reward.level,
			levelUp: reward.levelUp,
		};
		transaction.set(receiptReference, {
			lessonId,
			result: { ...savedResult, attemptResult },
		});
		return savedResult;
	});
}
