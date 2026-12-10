import type { Lesson } from "../../models/lesson";
import { openmoji } from "../images";

export const healthLesson: Lesson = {
	id: "health",
	level: 4,
	order: 3000,
	title: "Health",
	titleSl: "Zdravje",
	icon: openmoji("1F48A"),
	content: {
		wordIds: [
			"treatment",
			"pill",
			"vaccine",
			"bacteria",
			"ambulance",
			"fever",
			"therapy",
			"nutrition",
		],
		grammarHints: [
			{
				id: "health-grammar",
				titleSl: "Sklepanje: must, might, can't",
				explanationSl:
					"S temi glagoli povemo, kako prepričani smo, da nekaj drži.",
				rows: [
					{
						label: "Skoraj gotovo",
						pattern: "must + glagol",
						example: "She must be ill.",
					},
					{
						label: "Mogoče",
						pattern: "might + glagol",
						example: "It might help.",
					},
					{
						label: "Skoraj gotovo ne",
						pattern: "can't + glagol",
						example: "He can't be ill.",
					},
				],
			},
		],
		grammar: [
			{
				id: "health-1",
				sentence: "She has a fever and a cough. She ___ be ill.",
				options: ["can't", "must", "mustn't"],
				correctAnswer: "must",
			},
			{
				id: "health-2",
				sentence: "He has just run ten kilometres. He ___ be very ill.",
				options: ["can't", "must", "might"],
				correctAnswer: "can't",
			},
			{
				id: "health-3",
				sentence: "I'm not sure, but this pill ___ help you.",
				options: ["must", "can't", "might"],
				correctAnswer: "might",
			},
			{
				id: "health-4",
				sentence: "The ambulance is outside. Someone ___ need help.",
				options: ["can't", "must", "mustn't"],
				correctAnswer: "must",
			},
		],
	},
};
