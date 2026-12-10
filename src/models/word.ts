export interface Word {
	id: string;
	en: string;
	sl: string;
	cefr?: "B1" | "B2";
	definitionEn?: string;
	exampleEn?: string;
	synonyms?: string[]; // angleške sopomenke za zahtevnejše vaje
	imageSrc?: string; // OpenMoji img reference, if it makes sense
}
