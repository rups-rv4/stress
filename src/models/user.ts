import type { GameResults, LessonStars } from "./game";

export type LessonProgress =
	| { stars: 0; completedAt?: never; games: GameResults }
	| { stars: LessonStars; completedAt: string; games?: GameResults };

export function isLessonCompleted(
	progress: LessonProgress | undefined,
): boolean {
	return progress !== undefined && progress.stars > 0;
}

// Shranjeno v users/{uid}
export interface UserProfile {
	firstName: string;
	lastName: string;
	displayName: string;
	avatar: string; // id iz AVATARS
}

// Trgovina, tudi shranjeno v users/{uid}
export interface ShopState {
	shells: number; // školjke za nakupe
	ownedItems: string[]; // id-ji kupljenih tem, okvirjev in oblačil
	activeTheme: string;
	activeFrame: string;
	activeOutfit: string; // Tobijevo oblačilo
}

export type LearningLevel = "B1" | "B2";
export type OnboardingStatus = "pending" | "completed" | "skipped";

// Izbira iz uvoda, tudi shranjeno v users/{uid}
export interface LearningPreferences {
	learningLevel: LearningLevel | null;
	dailyGoal: number | null; // število aktivnosti na dan
	onboarding: OnboardingStatus | null; // null za račune, starejše od uvoda
}

export interface User extends UserProfile, ShopState, LearningPreferences {
	id: string;
	email: string;
	lessonProgress: Record<string, LessonProgress>;
}

export function getTotalStars(user: Pick<User, "lessonProgress">): number {
	return Object.values(user.lessonProgress).reduce(
		(sum, progress) => sum + progress.stars,
		0,
	);
}

export function getCompletedCount(user: User): number {
	return Object.values(user.lessonProgress).filter(isLessonCompleted).length;
}
