import type { Lesson } from "../../models/lesson";
import { openmoji } from "../images";

export const technologyLesson: Lesson = {
	id: "technology",
	level: 5,
	order: 1000,
	title: "Technology",
	titleSl: "Tehnologija",
	icon: openmoji("1F916"),
	content: {
		wordIds: [
			"software",
			"password",
			"keyboard",
			"battery",
			"satellite",
			"robot",
			"virtual",
			"innovation",
		],
		grammarHints: [
			{
				id: "technology-grammar",
				titleSl: "Trpnik",
				explanationSl:
					"Trpnik uporabimo, ko je pomembnejše dejanje kot oseba, ki ga opravi. Tvorimo ga z glagolom be in 3. obliko.",
				rows: [
					{
						label: "Sedanjik",
						pattern: "am/is/are + 3. oblika",
						example: "It is used every day.",
					},
					{
						label: "Preteklik",
						pattern: "was/were + 3. oblika",
						example: "It was sent in 1971.",
					},
					{
						label: "Prihodnjik",
						pattern: "will be + 3. oblika",
						example: "Robots will be used.",
					},
					{
						label: "Z modalnim glagolom",
						pattern: "must be + 3. oblika",
						example: "It must be changed.",
					},
				],
			},
		],
		grammar: [
			{
				id: "technology-1",
				sentence: "This software ___ by millions of people every day.",
				options: ["uses", "is used", "is using"],
				correctAnswer: "is used",
			},
			{
				id: "technology-2",
				sentence: "The first email ___ in 1971.",
				options: ["was sent", "sent", "is sent"],
				correctAnswer: "was sent",
			},
			{
				id: "technology-3",
				sentence: "The password must ___ every six months.",
				options: ["change", "changed", "be changed"],
				correctAnswer: "be changed",
			},
			{
				id: "technology-4",
				sentence: "Robots ___ in many factories in the future.",
				options: ["will use", "will be used", "are using"],
				correctAnswer: "will be used",
			},
		],
	},
};
