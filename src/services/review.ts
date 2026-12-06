import {
	collection,
	deleteDoc,
	doc,
	getDocs,
	serverTimestamp,
	Timestamp,
	updateDoc,
	writeBatch,
} from "firebase/firestore";
import { wordsById } from "../data";
import { lessonsById } from "../data/lessons";
import { db } from "../firebase";
import {
	firstReview,
	getReviewOutcome,
	LAST_REVIEW_STEP,
	type ReviewItem,
} from "../game/review";

function reviewCollection(uid: string) {
	return collection(db, "users", uid, "review");
}

export async function loadReviewItems(uid: string): Promise<ReviewItem[]> {
	const snapshot = await getDocs(reviewCollection(uid));
	return snapshot.docs.flatMap((document) => {
		const data = document.data();
		if (!wordsById.has(document.id)) return [];
		const step =
			Number.isInteger(data.step) &&
			data.step >= 0 &&
			data.step <= LAST_REVIEW_STEP
				? (data.step as number)
				: 0;
		const dueAt =
			data.dueAt instanceof Timestamp ? data.dueAt.toDate() : new Date(0);
		const lessonId = typeof data.lessonId === "string" ? data.lessonId : "";
		return [{ wordId: document.id, lessonId, step, dueAt }];
	});
}

export async function scheduleMistakes(
	uid: string,
	wordIds: string[],
	lessonId: string,
	now = new Date(),
): Promise<Date> {
	if (!lessonsById.has(lessonId)) throw new Error("Unknown lesson.");
	const { step, dueAt } = firstReview(now);
	const batch = writeBatch(db);
	for (const wordId of new Set(wordIds)) {
		if (!wordsById.has(wordId)) continue;
		batch.set(doc(reviewCollection(uid), wordId), {
			lessonId,
			addedAt: serverTimestamp(),
			step,
			dueAt: Timestamp.fromDate(dueAt),
		});
	}
	await batch.commit();
	return dueAt;
}

export async function saveReviewAnswer(
	uid: string,
	item: ReviewItem,
	correct: boolean,
	now = new Date(),
): Promise<boolean> {
	const reference = doc(reviewCollection(uid), item.wordId);
	const outcome = getReviewOutcome(item.step, correct, now);
	if (outcome.learned) {
		await deleteDoc(reference);
		return true;
	}
	await updateDoc(reference, {
		step: outcome.step,
		dueAt: Timestamp.fromDate(outcome.dueAt),
	});
	return false;
}

export async function removeWordFromReview(
	uid: string,
	wordId: string,
): Promise<void> {
	await deleteDoc(doc(reviewCollection(uid), wordId));
}
