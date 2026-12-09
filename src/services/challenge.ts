import {
	collection,
	doc,
	getDocsFromServer,
	runTransaction,
	type Firestore,
} from "firebase/firestore";
import { lessonsById } from "../data/lessons";
import { getTimedXp, isTimedRecord, isTimedScore } from "../game/timedQuiz";
import { getRewardUpdate } from "./progress";

export interface SaveChallengeResult {
	score: number;
	best: number; // rekord po tej igri
	previousBest: number | null;
	newRecord: boolean;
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

export async function saveTimedQuiz(
	db: Firestore,
	userId: string,
	lessonId: string,
	score: number,
	attemptId: string,
	now: Date = new Date(),
): Promise<SaveChallengeResult> {
	if (!lessonsById.has(lessonId)) throw new Error("Unknown lesson.");
	if (!isTimedScore(score)) throw new Error("Invalid score.");
	if (!attemptId || attemptId.includes("/"))
		throw new Error("Invalid attempt ID.");
	const userReference = doc(db, "users", userId);
	const reference = doc(db, "users", userId, "challenges", lessonId);
	const receiptReference = doc(db, "users", userId, "attempts", attemptId);

	return runTransaction(db, async (transaction) => {
		// Ponovno shranjevanje iste igre vrne že shranjen rezultat
		const receipt = await transaction.get(receiptReference);
		if (receipt.exists()) {
			const saved = receipt.data();
			if (saved.lessonId !== lessonId || saved.result?.score !== score) {
				throw new Error("Attempt ID already used.");
			}
			return saved.result as SaveChallengeResult;
		}
		const userSnapshot = await transaction.get(userReference);
		const snapshot = await transaction.get(reference);
		const stored: unknown = snapshot.data()?.best;
		const previousBest = isTimedScore(stored) ? stored : null;
		const newRecord = isTimedRecord(score, previousBest ?? undefined);
		const xpGained = getTimedXp(score, previousBest ?? undefined);
		const reward = getRewardUpdate(
			userSnapshot.data() ?? {},
			0,
			xpGained,
			now,
		);
		const result: SaveChallengeResult = {
			score,
			best: newRecord ? score : (previousBest ?? 0),
			previousBest,
			newRecord,
			xpGained,
			dailyGoalReached: reward.dailyGoalReached,
			streak: reward.streak,
			level: reward.level,
			levelUp: reward.levelUp,
		};
		if (newRecord) transaction.set(reference, { best: score });
		transaction.set(userReference, reward.data, { merge: true });
		transaction.set(receiptReference, { lessonId, result });
		return result;
	});
}
