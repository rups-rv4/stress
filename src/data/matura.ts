import type { GrammarTopic } from "../models/grammar";
import { openmoji } from "./images";

export const maturaTopics: GrammarTopic[] = [
	{
		id: "matura-tenses",
		titleSl: "Glagolski časi",
		descriptionSl:
			"Present perfect ali past simple, pretekli in prihodnji časi.",
		icon: openmoji("23F0"),
		lessonIds: [],
		hints: [
			{
				id: "matura-tenses-past",
				titleSl: "Sedanjost in preteklost",
				explanationSl:
					"Past simple uporabimo za končano dejanje ob znanem času v preteklosti. Present perfect poveže preteklost s sedanjostjo, zato ga ne uporabljamo z izrazi, kot so yesterday, last week in in 2019.",
				rows: [
					{
						label: "Past simple",
						pattern: "glagol + -ed / 2. oblika",
						example: "We saw the film last Saturday.",
					},
					{
						label: "Present perfect",
						pattern: "have / has + 3. oblika",
						example: "I have lived here since 2019.",
					},
					{
						label: "Past continuous",
						pattern: "was / were + -ing",
						example: "I was studying when my phone rang.",
					},
					{
						label: "Past perfect",
						pattern: "had + 3. oblika",
						example: "The train had already left.",
					},
				],
			},
			{
				id: "matura-tenses-future",
				titleSl: "Prihodnost",
				explanationSl:
					"Za vozne rede in urnike uporabimo present simple. Future perfect pove, kaj bo končano do določenega trenutka v prihodnosti.",
				rows: [
					{
						label: "Urnik",
						pattern: "present simple",
						example: "The train leaves at 7.45.",
					},
					{
						label: "Future perfect",
						pattern: "will have + 3. oblika",
						example: "I will have finished by six.",
					},
				],
			},
		],
		practice: [
			{
				id: "tenses-1",
				sentence: "I ___ in Ljubljana since 2019.",
				options: ["live", "have lived", "lived"],
				correctAnswer: "have lived",
			},
			{
				id: "tenses-2",
				sentence: "We ___ that film last Saturday.",
				options: ["have seen", "saw", "had seen"],
				correctAnswer: "saw",
			},
			{
				id: "tenses-3",
				sentence:
					"When we arrived at the station, the train ___ already left.",
				options: ["has", "had", "was"],
				correctAnswer: "had",
			},
			{
				id: "tenses-4",
				sentence: "I ___ for the exam when my phone rang.",
				options: ["studied", "was studying", "have studied"],
				correctAnswer: "was studying",
			},
			{
				id: "tenses-5",
				sentence: "Have you ever ___ to London?",
				options: ["went", "been", "go"],
				correctAnswer: "been",
			},
			{
				id: "tenses-6",
				sentence:
					"According to the timetable, the train ___ at 7.45 tomorrow morning.",
				options: ["leaves", "left", "has left"],
				correctAnswer: "leaves",
			},
			{
				id: "tenses-7",
				sentence:
					"She ___ English for six years before she moved to London.",
				options: ["had been studying", "has studied", "studies"],
				correctAnswer: "had been studying",
			},
			{
				id: "tenses-8",
				sentence: "By the time you get home, I ___ dinner.",
				options: ["will have cooked", "have cooked", "had cooked"],
				correctAnswer: "will have cooked",
			},
		],
	},
	{
		id: "matura-conditionals",
		titleSl: "Pogojniki",
		descriptionSl: "Ničti, prvi, drugi, tretji in mešani pogojnik.",
		icon: openmoji("1F914"),
		lessonIds: ["environment", "travel"],
		hints: [
			{
				id: "matura-conditionals-types",
				titleSl: "Vrste pogojnikov",
				explanationSl:
					"V delu z if za prihodnost ne uporabljamo will. Unless pomeni »razen če« oziroma »če ne«.",
				rows: [
					{
						label: "Ničti: splošna resnica",
						pattern: "if + present, present",
						example: "If you heat ice, it melts.",
					},
					{
						label: "Prvi: verjetna prihodnost",
						pattern: "if + present, will + glagol",
						example: "If it rains, we will stay at home.",
					},
					{
						label: "Drugi: nerealna sedanjost",
						pattern: "if + past, would + glagol",
						example: "If I were you, I would apply.",
					},
					{
						label: "Tretji: nerealna preteklost",
						pattern: "if + had + 3. oblika, would have + 3. oblika",
						example: "If she had studied, she would have passed.",
					},
					{
						label: "Mešani: preteklost → sedanjost",
						pattern: "if + had + 3. oblika, would + glagol",
						example:
							"If I had taken the job, I would live there now.",
					},
				],
			},
		],
		practice: [
			{
				id: "conditionals-1",
				sentence: "If you heat ice, it ___.",
				options: ["melts", "melted", "would have melted"],
				correctAnswer: "melts",
			},
			{
				id: "conditionals-2",
				sentence: "If it ___ tomorrow, we will stay at home.",
				options: ["rains", "will rain", "rained"],
				correctAnswer: "rains",
			},
			{
				id: "conditionals-3",
				sentence: "If I ___ you, I would apply for the scholarship.",
				options: ["am", "were", "had been"],
				correctAnswer: "were",
			},
			{
				id: "conditionals-4",
				sentence:
					"If she had studied harder, she ___ the exam last June.",
				options: ["would pass", "would have passed", "will pass"],
				correctAnswer: "would have passed",
			},
			{
				id: "conditionals-5",
				sentence: "Unless you ___ now, you will miss the bus.",
				options: ["leave", "don't leave", "will leave"],
				correctAnswer: "leave",
			},
			{
				id: "conditionals-6",
				sentence: "If I had more free time, I ___ a new language.",
				options: ["will learn", "would learn", "would have learned"],
				correctAnswer: "would learn",
			},
			{
				id: "conditionals-7",
				sentence: "If I had taken the job in London, I ___ there now.",
				options: ["would live", "will live", "would have lived"],
				correctAnswer: "would live",
			},
			{
				id: "conditionals-8",
				sentence:
					"We would have gone to the beach if the weather ___ better.",
				options: ["was", "had been", "would be"],
				correctAnswer: "had been",
			},
		],
	},
	{
		id: "matura-passive",
		titleSl: "Trpnik",
		descriptionSl:
			"Trpnik v različnih časih, z modalnimi glagoli in have something done.",
		icon: openmoji("1F4DD"),
		lessonIds: ["technology"],
		hints: [
			{
				id: "matura-passive-forms",
				titleSl: "Oblike trpnika",
				explanationSl:
					"Trpnik uporabimo, ko je pomembnejše dejanje kot to, kdo ga je naredil. Vedno ga sestavimo iz glagola be v pravem času in 3. oblike glagola.",
				rows: [
					{
						label: "Present simple",
						pattern: "am / is / are + 3. oblika",
						example: "English is spoken here.",
					},
					{
						label: "Past simple",
						pattern: "was / were + 3. oblika",
						example: "It was built in 1889.",
					},
					{
						label: "Present continuous",
						pattern: "is / are being + 3. oblika",
						example: "A bridge is being built.",
					},
					{
						label: "Present perfect",
						pattern: "has / have been + 3. oblika",
						example: "The thief hasn't been caught.",
					},
					{
						label: "Modalni glagol",
						pattern: "must / can / will + be + 3. oblika",
						example: "It must be sent by Friday.",
					},
					{
						label: "Nekdo naredi zame",
						pattern: "have + predmet + 3. oblika",
						example: "We had our house painted.",
					},
				],
			},
		],
		practice: [
			{
				id: "passive-1",
				sentence: "English ___ in many countries.",
				options: ["speaks", "is spoken", "is speaking"],
				correctAnswer: "is spoken",
			},
			{
				id: "passive-2",
				sentence: "The Eiffel Tower ___ in 1889.",
				options: ["built", "was built", "has built"],
				correctAnswer: "was built",
			},
			{
				id: "passive-3",
				sentence: "The results of the competition ___ next week.",
				options: [
					"will announce",
					"will be announced",
					"are announcing",
				],
				correctAnswer: "will be announced",
			},
			{
				id: "passive-4",
				sentence: "A new bridge ___ over the river at the moment.",
				options: ["is being built", "is built", "has been building"],
				correctAnswer: "is being built",
			},
			{
				id: "passive-5",
				sentence: "The thief ___ yet.",
				options: [
					"hasn't been caught",
					"didn't catch",
					"hasn't caught",
				],
				correctAnswer: "hasn't been caught",
			},
			{
				id: "passive-6",
				sentence: "The application must ___ by Friday.",
				options: ["send", "be sent", "been sent"],
				correctAnswer: "be sent",
			},
			{
				id: "passive-7",
				sentence: "I ___ a new phone for my birthday.",
				options: ["was given", "was giving", "gave"],
				correctAnswer: "was given",
			},
			{
				id: "passive-8",
				sentence: "We had our house ___ last summer.",
				options: ["paint", "painted", "painting"],
				correctAnswer: "painted",
			},
		],
	},
	{
		id: "matura-reported-speech",
		titleSl: "Poročani govor",
		descriptionSl:
			"Pomik časov, vprašanja, ukazi ter izrazi za čas in kraj.",
		icon: openmoji("1F5E3"),
		lessonIds: ["media"],
		hints: [
			{
				id: "matura-reported-speech-tenses",
				titleSl: "Pomik časov in vprašanja",
				explanationSl:
					"Ko o izjavi poročamo pozneje, gre glagol en čas nazaj. Za told vedno navedemo osebo (told me), za said ne. V poročanem vprašanju ni pomožnega glagola do in vrstni red je kot v trdilni povedi.",
				rows: [
					{
						label: "am / is → was",
						pattern: "said that + en čas nazaj",
						example: "She said that she was tired.",
					},
					{
						label: "past simple → past perfect",
						pattern: "lost → had lost",
						example: "Ana said that she had lost her keys.",
					},
					{
						label: "will → would",
						pattern: "will help → would help",
						example: "They said that they would help us.",
					},
					{
						label: "Vprašanje",
						pattern: "asked + if / whether / vprašalnica",
						example: "He asked me where I lived.",
					},
					{
						label: "Ukaz",
						pattern: "told + oseba + (not) to + glagol",
						example: "She told us not to be late.",
					},
				],
			},
			{
				id: "matura-reported-speech-time",
				titleSl: "Čas in kraj",
				explanationSl:
					"Če poročamo drug dan, se spremenijo tudi izrazi za čas.",
				rows: [
					{
						label: "today",
						pattern: "→ that day",
						example: "She said she was tired that day.",
					},
					{
						label: "tomorrow",
						pattern: "→ the next day",
						example: "He said he was leaving the next day.",
					},
					{
						label: "yesterday",
						pattern: "→ the day before",
						example: "She said she had lost them the day before.",
					},
				],
			},
		],
		practice: [
			{
				id: "reported-1",
				sentence:
					"“I am tired today,” Eva said last week. → Eva said that she ___ tired that day.",
				options: ["is", "was", "has been"],
				correctAnswer: "was",
			},
			{
				id: "reported-2",
				sentence:
					"“We will help you tomorrow,” they said last week. → They said that they ___ help us the next day.",
				options: ["will", "would", "are"],
				correctAnswer: "would",
			},
			{
				id: "reported-3",
				sentence:
					"“I lost my keys yesterday,” Ana said. → Ana said that she ___ her keys the day before.",
				options: ["has lost", "had lost", "loses"],
				correctAnswer: "had lost",
			},
			{
				id: "reported-4",
				sentence: "“Where do you live?” → He asked me where ___.",
				options: ["I lived", "did I live", "do I live"],
				correctAnswer: "I lived",
			},
			{
				id: "reported-5",
				sentence:
					"“Don't be late,” the teacher said. → The teacher told us ___ late.",
				options: ["not to be", "don't be", "not be"],
				correctAnswer: "not to be",
			},
			{
				id: "reported-6",
				sentence: "She ___ me that she was moving to Berlin.",
				options: ["said", "told", "asked"],
				correctAnswer: "told",
			},
			{
				id: "reported-7",
				sentence: "“Do you like jazz?” → He asked ___ I liked jazz.",
				options: ["whether", "that", "do"],
				correctAnswer: "whether",
			},
			{
				id: "reported-8",
				sentence:
					"“I'm leaving tomorrow,” Luka said last week. → Luka said that he was leaving ___.",
				options: ["tomorrow", "the next day", "yesterday"],
				correctAnswer: "the next day",
			},
		],
	},
];

export const maturaTopicsById = new Map<string, GrammarTopic>(
	maturaTopics.map((topic) => [topic.id, topic]),
);

export function getMaturaTopicsForLesson(lessonId: string): GrammarTopic[] {
	return maturaTopics.filter((topic) => topic.lessonIds.includes(lessonId));
}
