// table row, with actual grammar rules/examples
export interface GrammarHintRow {
	label: string;
	pattern: string;
	example: string;
}

// explanation of grammar before starting the exercise
export interface GrammarHint {
	id: string;
	titleSl: string;
	explanationSl: string;
	rows?: GrammarHintRow[]; // table of examples can be omitted
}

// the actual exercise
export interface GrammarPractice {
	id: string;
	sentence: string; // with exactly one ___ marker
	options: string[]; // words to choose from
	correctAnswer: string; // must match exactly one of the words
}

// grammar topic with explanation and exercises, e.g. for matura practice
export interface GrammarTopic {
	id: string;
	titleSl: string;
	descriptionSl: string;
	icon: string;
	lessonIds: string[];
	hints: GrammarHint[];
	practice: GrammarPractice[];
}
