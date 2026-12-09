import {
	collection,
	deleteDoc,
	doc,
	getDocs,
	serverTimestamp,
	writeBatch,
} from "firebase/firestore";
import { wordsById } from "../data";
import { db } from "../firebase";

function reviewCollection(uid: string) {
	return collection(db, "users", uid, "review");
}

export async function loadReviewWordIds(uid: string): Promise<string[]> {
	const snapshot = await getDocs(reviewCollection(uid));
	return snapshot.docs
		.map((document) => document.id)
		.filter((id) => wordsById.has(id));
}

export async function addWordsToReview(
	uid: string,
	wordIds: string[],
	lessonId: string,
): Promise<void> {
	const batch = writeBatch(db);
	for (const wordId of new Set(wordIds)) {
		if (!wordsById.has(wordId)) continue;
		batch.set(doc(reviewCollection(uid), wordId), {
			lessonId,
			addedAt: serverTimestamp(),
		});
	}
	await batch.commit();
}

export async function removeWordFromReview(
	uid: string,
	wordId: string,
): Promise<void> {
	await deleteDoc(doc(reviewCollection(uid), wordId));
}
