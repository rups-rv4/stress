import { lessons, wordsById } from "../data";
import { openmoji } from "../data/images";
import type { Lesson } from "../models/lesson";
import { REQUIRED_GAMES, type GameType } from "../models/game";
import { getTotalStars, isLessonCompleted, type User } from "../models/user";
import { getDefinitionWords } from "./definitions";
import { getSentenceWords } from "./sentences";

export interface Achievement {
	id: string;
	titleSl: string;
	descriptionSl: string;
	icon: string;
	isEarned: (user: User) => boolean;
}

// Dosežkov ne shranjujemo posebej, ampak jih vsakič izračunamo. (iz napredka lekcij in trgovine)
type AchievementUser = Pick<User, "lessonProgress" | "ownedItems">;

const STAR_GOAL = 30;
const STREAK_GOAL = 3;
const FIRST_B1_B2_LEVEL = 4;
const BASIC_LEVELS = [1, 2, 3];

function completedLessons(user: AchievementUser): Lesson[] {
	return lessons.filter((lesson) =>
		isLessonCompleted(user.lessonProgress[lesson.id]),
	);
}

// Lekcija je B2, če ima več kot polovica njenih besed oznako B2
export function isB2Lesson(lesson: Lesson): boolean {
	const b2 = lesson.content.wordIds.filter(
		(id) => wordsById.get(id)?.cefr === "B2",
	).length;
	return b2 > lesson.content.wordIds.length / 2;
}

// Igre, ki jih lekcija ponuja. Sestavi poved potrebuje primere povedi,
// Definicije pa angleške definicije besed.
export function getLessonGames(lesson: Lesson): GameType[] {
	const games: GameType[] = [...REQUIRED_GAMES];
	if (getSentenceWords(lesson).length > 0) games.push("sentences");
	if (getDefinitionWords(lesson).length > 0) games.push("definitions");
	return games;
}

function allGameResults(user: AchievementUser) {
	return Object.values(user.lessonProgress).flatMap((progress) =>
		Object.values(progress.games ?? {}),
	);
}

// Najdaljše zaporedje zaporednih dni, ko je bila končana vsaj ena lekcija
export function getLongestCompletionStreak(user: AchievementUser): number {
	const days = new Set<number>();
	for (const progress of Object.values(user.lessonProgress)) {
		if (!progress.completedAt) continue;
		const date = new Date(progress.completedAt);
		if (Number.isNaN(date.getTime())) continue;
		// Lokalni dan, da se dan ne zamakne zaradi časovnega pasu
		days.add(
			Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) /
				86_400_000,
		);
	}
	let longest = 0;
	for (const day of days) {
		if (days.has(day - 1)) continue;
		let length = 1;
		while (days.has(day + length)) length++;
		longest = Math.max(longest, length);
	}
	return longest;
}

export const ACHIEVEMENTS: Achievement[] = [
	{
		id: "first-lesson",
		titleSl: "Prvi korak",
		descriptionSl: "Končaj prvo lekcijo.",
		icon: openmoji("1F463"),
		isEarned: (user) => completedLessons(user).length > 0,
	},
	{
		id: "three-stars",
		titleSl: "Tri zvezdice",
		descriptionSl: "Končaj lekcijo s tremi zvezdicami.",
		icon: openmoji("2B50"),
		isEarned: (user) =>
			Object.values(user.lessonProgress).some(
				(progress) => progress.stars === 3,
			),
	},
	{
		id: "flawless",
		titleSl: "Brez napake",
		descriptionSl:
			"V ocenjeni igri odgovori na vse pravilno v prvem poskusu.",
		icon: openmoji("1F3AF"),
		isEarned: (user) =>
			allGameResults(user).some(
				(result) =>
					result.gameType !== "memory" &&
					result.gameType !== "timed" &&
					result.firstTryCorrect === result.totalItems,
			),
	},
	{
		id: "all-games",
		titleSl: "Vsestranski",
		descriptionSl: "V eni lekciji odigraj vse igre.",
		icon: openmoji("1F3AE"),
		isEarned: (user) =>
			lessons.some((lesson) => {
				const games = user.lessonProgress[lesson.id]?.games ?? {};
				return getLessonGames(lesson).every((game) => game in games);
			}),
	},
	{
		id: "sentence-master",
		titleSl: "Mojster povedi",
		descriptionSl: "V igri Sestavi poved doseži 100 %.",
		icon: openmoji("1F3C6"),
		isEarned: (user) =>
			allGameResults(user).some(
				(result) =>
					result.gameType === "sentences" &&
					result.firstTryCorrect === result.totalItems,
			),
	},
	{
		id: "first-b1-b2",
		titleSl: "Na poti v svet",
		descriptionSl: "Končaj prvo lekcijo na ravni B1–B2.",
		icon: openmoji("1F30D"),
		isEarned: (user) =>
			completedLessons(user).some(
				(lesson) => lesson.level >= FIRST_B1_B2_LEVEL,
			),
	},
	{
		id: "first-b2",
		titleSl: "Prva lekcija B2",
		descriptionSl: "Končaj lekcijo, v kateri je večina besed na ravni B2.",
		icon: openmoji("1F680"),
		isEarned: (user) => completedLessons(user).some(isB2Lesson),
	},
	{
		id: "basics",
		titleSl: "Osnove opravljene",
		descriptionSl: "Končaj vse lekcije prvih treh nivojev.",
		icon: openmoji("1F393"),
		isEarned: (user) =>
			lessons
				.filter((lesson) => BASIC_LEVELS.includes(lesson.level))
				.every((lesson) =>
					isLessonCompleted(user.lessonProgress[lesson.id]),
				),
	},
	{
		id: "streak-3",
		titleSl: "Tri dni zapored",
		descriptionSl: `Končaj vsaj eno lekcijo ${STREAK_GOAL} dni zapored.`,
		icon: openmoji("1F525"),
		isEarned: (user) => getLongestCompletionStreak(user) >= STREAK_GOAL,
	},
	{
		id: "star-collector",
		titleSl: "Zbiratelj zvezdic",
		descriptionSl: `Zberi ${STAR_GOAL} zvezdic.`,
		icon: openmoji("1F31F"),
		isEarned: (user) => getTotalStars(user) >= STAR_GOAL,
	},
	{
		id: "first-purchase",
		titleSl: "Prvi nakup",
		descriptionSl: "V trgovini kupi prvo temo, okvir ali oblačilo.",
		icon: openmoji("1F6CD"),
		isEarned: (user) => user.ownedItems.length > 0,
	},
];

export function getEarnedAchievementIds(user: User): Set<string> {
	return new Set(
		ACHIEVEMENTS.filter((achievement) => achievement.isEarned(user)).map(
			(achievement) => achievement.id,
		),
	);
}

// Dosežki, ki jih je uporabnik dobil med prejšnjim in novim stanjem
export function getNewAchievements(
	previous: ReadonlySet<string>,
	user: User,
): Achievement[] {
	const earned = getEarnedAchievementIds(user);
	return ACHIEVEMENTS.filter(
		(achievement) =>
			earned.has(achievement.id) && !previous.has(achievement.id),
	);
}
