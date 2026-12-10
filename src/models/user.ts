import type { GameResults, LessonStars } from "./game";

export type LessonProgress =
	| { stars: 0; completedAt?: never; games: GameResults }
	| { stars: LessonStars; completedAt: string; games?: GameResults };

export function isLessonCompleted(
	progress: LessonProgress | undefined,
): boolean {
	return progress !== undefined && progress.stars > 0;
}

// Svetli, temni ali sistemski videz; shranjeno v users/{uid}
export type ColorMode = "light" | "dark" | "system";

// Shranjeno v users/{uid}
export interface UserProfile {
	firstName: string;
	lastName: string;
	displayName: string;
	avatar: string; // id iz AVATARS
	hideMascot: boolean; // skrije Tobija, sporočila ostanejo kot obvestila
	colorMode: ColorMode;
}

// Profil skupaj s kodo razreda, ki ni del obrazca za urejanje.
export interface LoadedUserProfile extends UserProfile {
	classCode: string | null;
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

// Datumi so v obliki YYYY-MM-DD po lokalnem času naprave
export interface DailyActivity {
	date: string;
	count: number; // odigrane igre na ta dan
}

export interface Streak {
	count: number; // zaporedni dnevi z doseženim ciljem
	best: number;
	lastDate: string; // zadnji dan z doseženim ciljem
}

// Dnevni cilj in niz, tudi shranjeno v users/{uid}
export interface DailyProgress {
	dailyActivity: DailyActivity | null;
	streak: Streak | null;
	activityWeek: number[] | null; // igre za zadnjih 7 dni, glej game/streak.ts
}

// Točke izkušenj, tudi shranjeno v users/{uid}
export interface Experience {
	xp: number;
}

export interface User
	extends
		UserProfile,
		ShopState,
		LearningPreferences,
		DailyProgress,
		Experience {
	id: string;
	email: string;
	classCode: string | null; // razred, ki se mu je uporabnik pridružil
	lessonProgress: Record<string, LessonProgress>;
	challengeRecords: Record<string, number>; // rekordi izziva na čas po lekcijah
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
