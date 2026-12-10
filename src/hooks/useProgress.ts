import { createContext, useContext } from "react";
import type { Achievement } from "../game/achievements";
import type { GameResult } from "../models/game";
import type { User } from "../models/user";
import type { SaveChallengeResult } from "../services/challenge";
import type { SaveGameResult } from "../services/progress";

export interface ProgressContextValue {
	user: User | null;
	loading: boolean;
	error: unknown;
	refresh: () => Promise<void>;
	saveGame: (
		lessonId: string,
		result: GameResult,
		attemptId?: string,
	) => Promise<SaveGameResult>;
	saveChallenge: (
		lessonId: string,
		result: GameResult,
		attemptId: string,
	) => Promise<SaveChallengeResult>;
	newAchievements: Achievement[];
	dismissAchievement: () => void;
}

export const ProgressContext = createContext<ProgressContextValue | null>(null);

export function useProgress() {
	const progress = useContext(ProgressContext);
	if (!progress) throw new Error("ProgressProvider is required.");
	return progress;
}
