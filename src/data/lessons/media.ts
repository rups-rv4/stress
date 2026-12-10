import type { Lesson } from "../../models/lesson";
import { openmoji } from "../images";

export const mediaLesson: Lesson = {
	id: "media",
	level: 4,
	order: 2000,
	title: "Media",
	titleSl: "Mediji",
	icon: openmoji("1F4F0"),
	content: {
		wordIds: [
			"headline",
			"editor",
			"broadcast",
			"podcast",
			"channel",
			"documentary",
			"announcement",
			"script",
		],
		grammarHints: [
			{
				id: "media-grammar",
				titleSl: "Poročani govor",
				explanationSl:
					"Ko povemo, kaj je nekdo rekel ali vprašal, gre glagol običajno en čas nazaj. V odvisnem vprašanju je vrstni red enak kot v trdilni povedi.",
				rows: [
					{
						label: "Poved",
						pattern: "said that + en čas nazaj",
						example: "“I am busy.” → She said that she was busy.",
					},
					{
						label: "Vprašanje z vprašalnico",
						pattern: "asked + vprašalnica + oseba + glagol",
						example:
							"“Where do you work?” → He asked where I worked.",
					},
					{
						label: "Vprašanje da/ne",
						pattern: "asked + if",
						example: "“Do you like it?” → She asked if I liked it.",
					},
				],
			},
		],
		grammar: [
			{
				id: "media-1",
				sentence: "The editor said that she ___ busy that day.",
				options: ["be", "been", "was"],
				correctAnswer: "was",
			},
			{
				id: "media-2",
				sentence: "He asked me where I ___.",
				options: ["worked", "working", "to work"],
				correctAnswer: "worked",
			},
			{
				id: "media-3",
				sentence: "She asked me ___ I liked podcasts.",
				options: ["that", "if", "do"],
				correctAnswer: "if",
			},
			{
				id: "media-4",
				sentence:
					"Last month Tom promised that he ___ the script by the following Friday.",
				options: ["writes", "would finish", "finishing"],
				correctAnswer: "would finish",
			},
		],
	},
};
