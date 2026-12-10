import { wordsById } from "../data";
import type { GameResult } from "../models/game";
import type { Lesson } from "../models/lesson";
import type { Word } from "../models/word";
import { shuffle } from "../utils/shuffle";

export const TIMED_QUIZ_SECONDS = 60;
export const WRONG_PENALTY_SECONDS = 5;
// Enaka meja je v firestore.rules (maxTimedScore)
export const MAX_TIMED_SCORE = 100;

const OPTION_COUNT = 4;

export type TimedQuestionKind = "en-sl" | "sl-en" | "picture";

export interface TimedQuestion {
	word: Word;
	kind: TimedQuestionKind;
	options: Word[];
}

export function getTimedQuizWords(lesson: Lesson): Word[] {
	return [...new Set(lesson.content.wordIds)]
		.map((id) => wordsById.get(id))
		.filter((word): word is Word => word !== undefined);
}

// Pri vprašanju v angleščini so odgovori slovenski, sicer angleški
export function getOptionLabel(word: Word, kind: TimedQuestionKind): string {
	return kind === "en-sl" ? word.sl : word.en;
}

function createQuestion(word: Word, words: Word[]): TimedQuestion {
	const kinds: TimedQuestionKind[] = word.imageSrc?.trim()
		? ["en-sl", "sl-en", "picture"]
		: ["en-sl", "sl-en"];
	const kind = kinds[Math.floor(Math.random() * kinds.length)];
	const labels = new Set([getOptionLabel(word, kind)]);
	const others: Word[] = [];
	for (const option of shuffle(words)) {
		const label = getOptionLabel(option, kind);
		if (labels.has(label) || others.length === OPTION_COUNT - 1) continue;
		labels.add(label);
		others.push(option);
	}
	return { word, kind, options: shuffle([word, ...others]) };
}

// Besede pridejo v premešanih krogih, ista beseda ni nikoli dvakrat zapored
export function createQuestionStream(words: Word[]): () => TimedQuestion {
	let deck: Word[] = [];
	let last: Word | undefined;
	return () => {
		if (deck.length === 0) {
			deck = shuffle(words);
			if (deck.length > 1 && deck[0] === last) {
				[deck[0], deck[1]] = [deck[1], deck[0]];
			}
		}
		const [word, ...rest] = deck;
		deck = rest;
		last = word;
		return createQuestion(word, words);
	};
}

export function isTimedScore(value: unknown): value is number {
	return (
		typeof value === "number" &&
		Number.isSafeInteger(value) &&
		value >= 0 &&
		value <= MAX_TIMED_SCORE
	);
}

export function isTimedRecord(score: number, best?: number): boolean {
	return score > 0 && score > (best ?? 0);
}

// Rezultat izziva je običajen GameResult, da zanj veljajo iste zvezde,
// školjke in XP kot za ostale igre. Če uporabnik ne odgovori na nobeno
// vprašanje, eno štejemo kot zgrešeno, da je rezultat veljaven.
export function createTimedResult(
	score: number,
	wrongCount: number,
): GameResult {
	if (!Number.isSafeInteger(score) || score < 0) {
		throw new Error("Invalid timed score.");
	}
	if (!Number.isSafeInteger(wrongCount) || wrongCount < 0) {
		throw new Error("Invalid wrong answer count.");
	}
	const errors = score === 0 && wrongCount === 0 ? 1 : wrongCount;
	return {
		gameType: "timed",
		totalItems: score + errors,
		firstTryCorrect: score,
		firstAttemptErrorItems: errors,
		rawIncorrectSubmissions: errors,
		memoryMismatches: 0,
	};
}
