import type { GameResult } from "../models/game";
import { getGameStars } from "./scoring";

const BASE_XP = 10;
const XP_PER_STAR = 10;
const MEMORY_XP = 20;
const REPLAY_XP = 5;
// Enaka meja je v firestore.rules (maxGameXp)
export const MAX_GAME_XP = BASE_XP + 3 * XP_PER_STAR;

// Razlika med zaporednimi nivoji raste za LEVEL_STEP: 100, 200, 300 ...
const LEVEL_STEP = 100;

export interface LevelProgress {
	level: number;
	current: number; // XP, zbrane na tem nivoju
	needed: number; // XP od začetka tega do začetka naslednjega nivoja
}

function getCompletionXp(result: GameResult): number {
	const stars = getGameStars(result);
	return stars === null ? MEMORY_XP : BASE_XP + stars * XP_PER_STAR;
}

// Ponovitev prinese malo XP in dodatek samo za izboljšanje najboljšega rezultata
export function getGameXp(attempt: GameResult, previous?: GameResult): number {
	const reward = getCompletionXp(attempt);
	if (!previous) return reward;
	if (previous.gameType !== attempt.gameType) {
		throw new Error("Cannot compare different games.");
	}
	return REPLAY_XP + Math.max(0, reward - getCompletionXp(previous));
}

export function getLevelStart(level: number): number {
	return (LEVEL_STEP / 2) * level * (level - 1);
}

export function getLevel(xp: number): number {
	if (!Number.isSafeInteger(xp) || xp < 0) throw new Error("Invalid XP.");
	let level = 1;
	while (xp >= getLevelStart(level + 1)) level++;
	return level;
}

export function getLevelProgress(xp: number): LevelProgress {
	const level = getLevel(xp);
	const start = getLevelStart(level);
	return {
		level,
		current: xp - start,
		needed: getLevelStart(level + 1) - start,
	};
}
