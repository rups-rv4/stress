import type { LearningLevel } from "../models/user";
import type { Word } from "../models/word";
import { shuffle } from "../utils/shuffle";

export type PlacementTier = "basic" | LearningLevel;

export interface PlacementQuestion {
	id: string;
	tier: PlacementTier;
	prompt: string;
	sentence?: string; // poved z izpuščeno besedo, samo pri dopolnjevanju
	options: string[];
	answer: string;
}

export interface PlacementResult {
	suggested: LearningLevel;
	correct: Record<PlacementTier, number>;
	total: Record<PlacementTier, number>;
}

// Od lažjih proti težjim, skupaj 12 vprašanj
const QUESTION_COUNT: Record<PlacementTier, number> = {
	basic: 3,
	B1: 4,
	B2: 5,
};

export const PLACEMENT_TIERS: PlacementTier[] = ["basic", "B1", "B2"];

const BLANK = "_____";

function getTier(word: Word): PlacementTier {
	return word.cefr ?? "basic";
}

function escapeRegExp(text: string): string {
	return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function blankSentence(word: Word): string | null {
	if (!word.exampleEn) return null;
	const pattern = new RegExp(`\\b${escapeRegExp(word.en)}\\b`, "i");
	return pattern.test(word.exampleEn)
		? word.exampleEn.replace(pattern, BLANK)
		: null;
}

function pickOptions(correct: string, pool: string[], count = 3): string[] {
	const distractors = shuffle(
		[...new Set(pool)].filter((option) => option !== correct),
	).slice(0, count);
	return shuffle([correct, ...distractors]);
}

function createQuestion(word: Word, pool: Word[]): PlacementQuestion {
	const tier = getTier(word);
	const sentence = blankSentence(word);
	// Na višjih ravneh je polovica vprašanj dopolnjevanje povedi
	if (tier !== "basic" && sentence && Math.random() < 0.5) {
		return {
			id: word.id,
			tier,
			prompt: "Katera beseda manjka v povedi?",
			sentence,
			options: pickOptions(
				word.en,
				pool.map((w) => w.en),
			),
			answer: word.en,
		};
	}
	return {
		id: word.id,
		tier,
		prompt: `Kaj pomeni "${word.en}"?`,
		options: pickOptions(
			word.sl,
			pool.map((w) => w.sl),
		),
		answer: word.sl,
	};
}

export function createPlacementTest(words: Word[]): PlacementQuestion[] {
	return PLACEMENT_TIERS.flatMap((tier) => {
		const pool = words.filter((word) => getTier(word) === tier);
		return shuffle(pool)
			.slice(0, QUESTION_COUNT[tier])
			.map((word) => createQuestion(word, pool));
	});
}

// B2 predlagamo, če uporabnik reši večino vprašanj B1 in B2
export function suggestLevel(
	questions: PlacementQuestion[],
	answers: (string | null)[],
): PlacementResult {
	const correct = { basic: 0, B1: 0, B2: 0 };
	const total = { basic: 0, B1: 0, B2: 0 };
	questions.forEach((question, index) => {
		total[question.tier]++;
		if (answers[index] === question.answer) correct[question.tier]++;
	});

	const strong = (tier: PlacementTier) =>
		total[tier] > 0 && correct[tier] / total[tier] >= 0.6;
	return {
		suggested: strong("B1") && strong("B2") ? "B2" : "B1",
		correct,
		total,
	};
}
