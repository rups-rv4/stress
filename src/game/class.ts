import type { ClassMember } from "../models/class";
import { toDateKey } from "./streak";

// Koda razreda: 6 znakov brez podobnih (I/O/0/1), da jo je lahko prepisati.
const CODE_ALPHABET = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
const CODE_PATTERN = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{6}$/;

export const CLASS_CODE_LENGTH = 6;
export const CLASS_NAME_MAX = 40;

export function generateClassCode(): string {
	const values = crypto.getRandomValues(new Uint8Array(CLASS_CODE_LENGTH));
	return Array.from(
		values,
		(value) => CODE_ALPHABET[value % CODE_ALPHABET.length],
	).join("");
}

export function normalizeClassCode(value: string): string {
	return value.trim().toUpperCase();
}

export function isClassCode(value: unknown): value is string {
	return typeof value === "string" && CODE_PATTERN.test(value);
}

export function parseClassCode(value: unknown): string | null {
	return isClassCode(value) ? value : null;
}

// Teden se začne v ponedeljek po lokalnem času naprave.
export function getWeekStart(date: Date): string {
	const monday = new Date(
		date.getFullYear(),
		date.getMonth(),
		date.getDate() - ((date.getDay() + 6) % 7),
	);
	return toDateKey(monday);
}

export function formatWeekRange(weekStart: string): string {
	const [year, month, day] = weekStart.split("-").map(Number);
	const start = new Date(year, month - 1, day);
	const end = new Date(year, month - 1, day + 6);
	const format = new Intl.DateTimeFormat("sl-SI", {
		day: "numeric",
		month: "long",
	});
	return `${format.format(start)} – ${format.format(end)} ${end.getFullYear()}`;
}

// Člani, ki v tem tednu še niso igrali, imajo 0 XP; izenačene razvrstimo po imenu.
export function getWeeklyLeaderboard(
	members: ClassMember[],
	weekStart: string,
): ClassMember[] {
	return members
		.map((member) => ({
			...member,
			xpWeek: member.weekStart === weekStart ? member.xpWeek : 0,
		}))
		.sort(
			(a, b) =>
				b.xpWeek - a.xpWeek ||
				a.displayName.localeCompare(b.displayName, "sl"),
		);
}
