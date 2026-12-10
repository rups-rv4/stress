import type { Lesson } from "../../models/lesson";
import { openmoji } from "../images";

export const workAndCareersLesson: Lesson = {
	id: "work-and-careers",
	level: 5,
	order: 3000,
	title: "Work & Careers",
	titleSl: "Delo in poklici",
	icon: openmoji("1F4DD"),
	content: {
		wordIds: [
			"application",
			"contract",
			"qualification",
			"deadline",
			"income",
			"firefighter",
			"mechanic",
			"judge",
		],
		grammarHints: [
			{
				id: "work-and-careers-grammar",
				titleSl: "Oziralni odvisniki",
				explanationSl:
					"Z njimi natančneje povemo, o kom ali čem govorimo.",
				rows: [
					{
						label: "Oseba",
						pattern: "who",
						example: "a person who repairs cars",
					},
					{
						label: "Stvar",
						pattern: "which",
						example: "a contract which I signed",
					},
					{
						label: "Kraj",
						pattern: "where",
						example: "an office where she works",
					},
					{
						label: "Čigar",
						pattern: "whose",
						example: "a woman whose son is a firefighter",
					},
				],
			},
		],
		grammar: [
			{
				id: "work-and-careers-1",
				sentence: "A mechanic is a person ___ repairs cars.",
				options: ["which", "who", "where"],
				correctAnswer: "who",
			},
			{
				id: "work-and-careers-2",
				sentence: "This is the office ___ my sister works.",
				options: ["where", "which", "who"],
				correctAnswer: "where",
			},
			{
				id: "work-and-careers-3",
				sentence: "I met a woman ___ son is a firefighter.",
				options: ["who", "which", "whose"],
				correctAnswer: "whose",
			},
			{
				id: "work-and-careers-4",
				sentence: "The contract ___ I signed is for one year.",
				options: ["who", "which", "where"],
				correctAnswer: "which",
			},
		],
	},
};
