import type { Lesson } from "../../models/lesson";
import { openmoji } from "../images";

export const travelLesson: Lesson = {
	id: "travel",
	level: 4,
	order: 1000,
	title: "Travel",
	titleSl: "Potovanja",
	icon: openmoji("1F6EB"),
	content: {
		wordIds: [
			"destination",
			"accommodation",
			"departure",
			"landing",
			"border",
			"explore",
			"landscape",
			"cruise",
		],
		grammarHints: [
			{
				id: "travel-grammar",
				titleSl: "Tretji pogojnik",
				explanationSl:
					"Z njim govorimo o preteklosti, ki se ni zgodila in je ne moremo več spremeniti.",
				rows: [
					{
						label: "Pogoj",
						pattern: "if + had + 3. oblika",
						example: "If we had left earlier, …",
					},
					{
						label: "Posledica",
						pattern: "would have + 3. oblika",
						example: "… we would have caught the train.",
					},
				],
			},
		],
		grammar: [
			{
				id: "travel-1",
				sentence: "If we had left earlier, we ___ the flight.",
				options: ["won't miss", "wouldn't have missed", "didn't miss"],
				correctAnswer: "wouldn't have missed",
			},
			{
				id: "travel-2",
				sentence:
					"If I ___ about the delay, I would have stayed at home.",
				options: ["had known", "know", "would know"],
				correctAnswer: "had known",
			},
			{
				id: "travel-3",
				sentence:
					"They would have explored the island if they ___ more time.",
				options: ["have", "would have", "had had"],
				correctAnswer: "had had",
			},
			{
				id: "travel-4",
				sentence: "What would you have done if you ___ your passport?",
				options: ["lose", "had lost", "would lose"],
				correctAnswer: "had lost",
			},
		],
	},
};
