import { words } from "../data";
import type { Word } from "../models/word";
import { shuffle } from "../utils/shuffle";

// Intervali ponavljanja v dneh. Pravilen odgovor pomakne besedo na naslednji
// interval, napačen jo vrne na prvega.
export const REVIEW_INTERVAL_DAYS = [1, 3, 7, 14] as const;
export const LAST_REVIEW_STEP = REVIEW_INTERVAL_DAYS.length - 1;

export interface ReviewItem {
	wordId: string;
	lessonId: string;
	step: number; // indeks v REVIEW_INTERVAL_DAYS
	dueAt: Date; // od tega trenutka naprej je beseda na vrsti
}

export type ReviewOutcome =
	{ learned: true } | { learned: false; step: number; dueAt: Date };

// Začetek lokalnega dneva čez toliko dni, da je beseda na vrsti cel dan
export function startOfDayIn(days: number, now: Date): Date {
	const date = new Date(now);
	date.setHours(0, 0, 0, 0);
	date.setDate(date.getDate() + days);
	return date;
}

// Beseda, pri kateri se uporabnik zmoti, pride na vrsto jutri
export function firstReview(now: Date): { step: number; dueAt: Date } {
	return { step: 0, dueAt: startOfDayIn(REVIEW_INTERVAL_DAYS[0], now) };
}

export function getReviewOutcome(
	step: number,
	correct: boolean,
	now: Date,
): ReviewOutcome {
	if (!correct) return { learned: false, ...firstReview(now) };
	// Pravilen odgovor po zadnjem intervalu (14 dni) pomeni, da besedo zna
	if (step >= LAST_REVIEW_STEP) return { learned: true };
	const next = Math.max(0, step) + 1;
	return {
		learned: false,
		step: next,
		dueAt: startOfDayIn(REVIEW_INTERVAL_DAYS[next], now),
	};
}

export function isDue(item: ReviewItem, now: Date): boolean {
	return item.dueAt.getTime() <= now.getTime();
}

export function getDueItems(items: ReviewItem[], now: Date): ReviewItem[] {
	return items
		.filter((item) => isDue(item, now))
		.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime());
}

export interface ReviewQuestion {
	item: ReviewItem;
	word: Word;
	example: string | null; // primer povedi s praznim mestom namesto besede
	options: string[]; // angleške besede, ena je pravilna
}

const OPTION_COUNT = 4;

function escapeRegExp(text: string) {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Primer pokažemo samo, če v njem lahko skrijemo iskano besedo
export function blankExample(word: Word): string | null {
	if (!word.exampleEn) return null;
	const pattern = new RegExp(`\\b${escapeRegExp(word.en)}\\b`, "i");
	return pattern.test(word.exampleEn)
		? word.exampleEn.replace(pattern, "___")
		: null;
}

export function createReviewQuestion(
	item: ReviewItem,
	word: Word,
	lessonWordIds: readonly string[] = [],
): ReviewQuestion {
	const isOther = (other: Word) =>
		other.id !== word.id &&
		other.en.toLowerCase() !== word.en.toLowerCase();
	// Najprej besede iz iste lekcije, ker so bolj podobne
	const sameLesson = shuffle(
		words.filter(
			(other) => lessonWordIds.includes(other.id) && isOther(other),
		),
	);
	const rest = shuffle(
		words.filter(
			(other) => !lessonWordIds.includes(other.id) && isOther(other),
		),
	);
	const distractors = [
		...new Set([...sameLesson, ...rest].map((w) => w.en)),
	].slice(0, OPTION_COUNT - 1);
	return {
		item,
		word,
		example: blankExample(word),
		options: shuffle([word.en, ...distractors]),
	};
}
