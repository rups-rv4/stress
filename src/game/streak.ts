import type { DailyActivity, Streak } from "../models/user";
import { plural } from "../utils/plural";

// Velja za uporabnike, ki cilja niso izbrali (uvod preskočen ali starejši račun)
export const DEFAULT_DAILY_GOAL = 4;

export interface ActivityUpdate {
	dailyActivity: DailyActivity;
	streak: Streak | null;
	goalReached: boolean; // cilj je bil dosežen s to igro
}

export function toDateKey(date: Date): string {
	const month = String(date.getMonth() + 1).padStart(2, "0");
	const day = String(date.getDate()).padStart(2, "0");
	return `${date.getFullYear()}-${month}-${day}`;
}

export function addDays(dateKey: string, days: number): string {
	const [year, month, day] = dateKey.split("-").map(Number);
	return toDateKey(new Date(year, month - 1, day + days));
}

export function recordActivity(
	activity: DailyActivity | null,
	streak: Streak | null,
	goal: number,
	today: string,
): ActivityUpdate {
	const count = activity?.date === today ? activity.count + 1 : 1;
	const dailyActivity = { date: today, count };

	if (count < goal || streak?.lastDate === today) {
		return { dailyActivity, streak, goalReached: false };
	}

	const continues = streak?.lastDate === addDays(today, -1);
	const next = continues ? streak.count + 1 : 1;
	return {
		dailyActivity,
		streak: {
			count: next,
			best: Math.max(streak?.best ?? 0, next),
			lastDate: today,
		},
		goalReached: true,
	};
}

export function getTodayCount(
	activity: DailyActivity | null,
	today: string,
): number {
	return activity?.date === today ? activity.count : 0;
}

// Niz ostane, dokler je cilj dosežen danes ali včeraj
export function getCurrentStreak(streak: Streak | null, today: string): number {
	if (!streak) return 0;
	const active =
		streak.lastDate === today || streak.lastDate === addDays(today, -1);
	return active ? streak.count : 0;
}

export function formatDays(days: number): string {
	return plural(days, ["dan", "dneva", "dnevi", "dni"]);
}
