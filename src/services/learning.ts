import { doc, getDoc, updateDoc, type DocumentData } from "firebase/firestore";
import { isDailyGoal, isLearningLevel } from "../data/learning";
import { db } from "../firebase";
import type {
	LearningLevel,
	LearningPreferences,
	OnboardingStatus,
} from "../models/user";

const ONBOARDING_STATUSES: OnboardingStatus[] = [
	"pending",
	"completed",
	"skipped",
];

export function parseLearningPreferences(
	data: DocumentData,
): LearningPreferences {
	return {
		learningLevel: isLearningLevel(data.learningLevel)
			? data.learningLevel
			: null,
		dailyGoal: isDailyGoal(data.dailyGoal) ? data.dailyGoal : null,
		onboarding: ONBOARDING_STATUSES.includes(data.onboarding)
			? data.onboarding
			: null,
	};
}

export async function loadLearningPreferences(
	uid: string,
): Promise<LearningPreferences> {
	const snapshot = await getDoc(doc(db, "users", uid));
	return parseLearningPreferences(snapshot.data() ?? {});
}

export async function saveLearningPreferences(
	uid: string,
	learningLevel: LearningLevel,
	dailyGoal: number,
): Promise<void> {
	if (!isLearningLevel(learningLevel) || !isDailyGoal(dailyGoal)) {
		throw new Error("invalid-preferences");
	}
	await updateDoc(doc(db, "users", uid), {
		learningLevel,
		dailyGoal,
		onboarding: "completed",
	});
}

export async function setOnboardingStatus(
	uid: string,
	onboarding: OnboardingStatus,
): Promise<void> {
	await updateDoc(doc(db, "users", uid), { onboarding });
}
