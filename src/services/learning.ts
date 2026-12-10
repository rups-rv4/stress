import { doc, getDoc, updateDoc, type DocumentData } from "firebase/firestore";
import { isDailyGoal, isLearningLevel } from "../data/learning";
import { db } from "../firebase";
import type {
	DailyActivity,
	DailyProgress,
	Experience,
	LearningLevel,
	LearningPreferences,
	OnboardingStatus,
	Streak,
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

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function isCount(value: unknown): value is number {
	return Number.isSafeInteger(value) && (value as number) >= 0;
}

function parseDailyActivity(value: unknown): DailyActivity | null {
	const data = value as Partial<DailyActivity> | undefined;
	return typeof data?.date === "string" &&
		DATE_KEY.test(data.date) &&
		isCount(data.count)
		? { date: data.date, count: data.count }
		: null;
}

function parseStreak(value: unknown): Streak | null {
	const data = value as Partial<Streak> | undefined;
	return typeof data?.lastDate === "string" &&
		DATE_KEY.test(data.lastDate) &&
		isCount(data.count) &&
		isCount(data.best)
		? { count: data.count, best: data.best, lastDate: data.lastDate }
		: null;
}

export function parseDailyProgress(data: DocumentData): DailyProgress {
	return {
		dailyActivity: parseDailyActivity(data.dailyActivity),
		streak: parseStreak(data.streak),
		activityWeek:
			Array.isArray(data.activityWeek) &&
			data.activityWeek.length === 7 &&
			data.activityWeek.every(isCount)
				? data.activityWeek
				: null,
	};
}

export function parseXp(data: DocumentData): number {
	return isCount(data.xp) ? data.xp : 0;
}

export async function loadLearningState(
	uid: string,
): Promise<LearningPreferences & DailyProgress & Experience> {
	const data = (await getDoc(doc(db, "users", uid))).data() ?? {};
	return {
		...parseLearningPreferences(data),
		...parseDailyProgress(data),
		xp: parseXp(data),
	};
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
