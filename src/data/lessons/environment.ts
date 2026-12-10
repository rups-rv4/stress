import type { Lesson } from "../../models/lesson";
import { openmoji } from "../images";

export const environmentLesson: Lesson = {
	id: "environment",
	level: 5,
	order: 2000,
	title: "Environment",
	titleSl: "Okolje",
	icon: openmoji("1F9A4"),
	content: {
		wordIds: [
			"drought",
			"flood",
			"hurricane",
			"earthquake",
			"waste",
			"fuel",
			"solar",
			"species",
		],
		grammarHints: [
			{
				id: "environment-grammar",
				titleSl: "Ničti, prvi in drugi pogojnik",
				explanationSl:
					"Ničti opisuje splošna dejstva, prvi možno prihodnost, drugi pa namišljeno situacijo.",
				rows: [
					{
						label: "Ničti",
						pattern: "if + sedanjik, sedanjik",
						example: "If you heat ice, it melts.",
					},
					{
						label: "Prvi",
						pattern: "if + sedanjik, will + glagol",
						example: "If it rains, we will stay.",
					},
					{
						label: "Drugi",
						pattern: "if + preteklik, would + glagol",
						example: "If I were you, I would go.",
					},
				],
			},
		],
		grammar: [
			{
				id: "environment-1",
				sentence: "If you heat ice, it ___.",
				options: ["melted", "melts", "would melt"],
				correctAnswer: "melts",
			},
			{
				id: "environment-2",
				sentence: "If we don't act now, more species ___.",
				options: ["will disappear", "disappeared", "would disappear"],
				correctAnswer: "will disappear",
			},
			{
				id: "environment-3",
				sentence:
					"If I ___ the mayor, I would close the centre to cars.",
				options: ["am", "will be", "were"],
				correctAnswer: "were",
			},
			{
				id: "environment-4",
				sentence: "If everyone used solar power, we ___ less fuel.",
				options: ["need", "would need", "will need"],
				correctAnswer: "would need",
			},
		],
	},
};
