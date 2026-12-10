import { words, wordsById } from "../data";
import type { Lesson } from "../models/lesson";
import type { Word } from "../models/word";
import { shuffle } from "../utils/shuffle";

export const DEFINITION_OPTION_COUNT = 4;

export interface DefinitionQuestion {
	word: Word;
	definition: string;
	options: Word[];
}


const SIMILAR_WORDS: readonly (readonly string[])[] = [
	["treatment", "therapy"],
	["broadcast", "channel"],
];

function areSimilar(a: Word, b: Word): boolean {
	return SIMILAR_WORDS.some(
		(group) => group.includes(a.id) && group.includes(b.id),
	);
}

function hasDefinition(word: Word | undefined): word is Word {
	return (word?.definitionEn?.trim() ?? "") !== "";
}

export function getDefinitionWords(lesson: Lesson): Word[] {
	return [...new Set(lesson.content.wordIds)]
		.map((id) => wordsById.get(id))
		.filter(hasDefinition);
}

export function createDefinitionQuestion(
	word: Word,
	lessonWords: readonly Word[],
): DefinitionQuestion {
	const fits = (other: Word) =>
		other.id !== word.id &&
		other.en.toLowerCase() !== word.en.toLowerCase() &&
		!areSimilar(word, other);
	const sameLesson = shuffle(lessonWords.filter(fits));
	const others = shuffle(
		words.filter(
			(other) =>
				hasDefinition(other) &&
				fits(other) &&
				!lessonWords.some((lessonWord) => lessonWord.id === other.id),
		),
	);
	const distractors: Word[] = [];
	for (const candidate of [...sameLesson, ...others]) {
		if (distractors.length === DEFINITION_OPTION_COUNT - 1) break;
		if (distractors.some((picked) => areSimilar(picked, candidate)))
			continue;
		distractors.push(candidate);
	}
	return {
		word,
		definition: word.definitionEn ?? "",
		options: shuffle([word, ...distractors]),
	};
}

export function createDefinitionQuestions(
	lesson: Lesson,
): DefinitionQuestion[] {
	const lessonWords = getDefinitionWords(lesson);
	return shuffle(lessonWords).map((word) =>
		createDefinitionQuestion(word, lessonWords),
	);
}
