import { wordsById } from "../data";
import type { Lesson } from "../models/lesson";
import type { Word } from "../models/word";
import { shuffle } from "../utils/shuffle";

export interface SentenceToken {
	id: string; // enolični id, ker se ista beseda lahko ponovi (npr. "the")
	text: string;
}

export interface SentenceQuestion {
	word: Word;
	sentence: string; // celotna poved, kot jo prikažemo po napaki
	tokens: SentenceToken[]; // besede v pravilnem vrstnem redu
	ending: string; // ločilo na koncu, ki ga ni treba razvrščati
}

// Besede lekcije, ki imajo primer povedi
export function getSentenceWords(lesson: Lesson): Word[] {
	return lesson.content.wordIds
		.map((id) => wordsById.get(id))
		.filter(
			(word): word is Word =>
				word !== undefined && (word.exampleEn?.trim() ?? "") !== "",
		);
}

export function createSentenceQuestion(word: Word): SentenceQuestion {
	const sentence = (word.exampleEn ?? "").trim();
	const match = /^(.*?)([.!?]*)$/.exec(sentence);
	const body = match?.[1] ?? sentence;
	const ending = match?.[2] ?? "";
	const tokens = body
		.split(/\s+/)
		.filter(Boolean)
		.map((text, i) => ({ id: `${word.id}-${i}`, text }));
	return { word, sentence, tokens, ending };
}

export function createSentenceQuestions(lesson: Lesson): SentenceQuestion[] {
	return shuffle(getSentenceWords(lesson).map(createSentenceQuestion));
}

// Premešane besede, ki niso v pravilnem vrstnem redu (če je to mogoče)
export function shuffleTokens(question: SentenceQuestion): SentenceToken[] {
	const correct = joinTokens(question.tokens);
	let result = shuffle(question.tokens);
	for (let i = 0; i < 10 && joinTokens(result) === correct; i++) {
		result = shuffle(question.tokens);
	}
	return result;
}

export function joinTokens(tokens: readonly SentenceToken[]): string {
	return tokens.map((token) => token.text).join(" ");
}

// Primerjamo besedilo, zato je vseeno, katera od enakih besed je kje
export function isCorrectOrder(
	question: SentenceQuestion,
	answer: readonly SentenceToken[],
): boolean {
	return joinTokens(answer) === joinTokens(question.tokens);
}

// Premakne besedo na mesto pred drugo besedo ali na konec seznama
export function moveToken(
	tokens: readonly SentenceToken[],
	token: SentenceToken,
	beforeId: string | null,
): SentenceToken[] {
	const rest = tokens.filter((t) => t.id !== token.id);
	const index =
		beforeId === null ? -1 : rest.findIndex((t) => t.id === beforeId);
	if (index === -1) return [...rest, token];
	return [...rest.slice(0, index), token, ...rest.slice(index)];
}
