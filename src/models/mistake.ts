export interface GameMistake {
	id: string;
	wordId?: string;
	prompt: string;
	given: string; // tvoj odgovor
	correct: string;
}
