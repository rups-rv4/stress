import {
	collection,
	deleteField,
	doc,
	getDocFromServer,
	getDocsFromServer,
	runTransaction,
	serverTimestamp,
	type DocumentData,
	type Firestore,
	type Transaction,
} from "firebase/firestore";
import {
	CLASS_NAME_MAX,
	generateClassCode,
	getWeekStart,
	isClassCode,
	normalizeClassCode,
	parseClassCode,
} from "../game/class";
import type { ClassInfo, ClassMember } from "../models/class";

// Javni podatki, ki jih razred potrebuje za lestvico.
export interface ClassProfile {
	displayName: string;
	avatar: string;
}

const DATE_KEY = /^\d{4}-\d{2}-\d{2}$/;

function isCount(value: unknown): value is number {
	return Number.isSafeInteger(value) && (value as number) >= 0;
}

export function parseClassInfo(
	code: string,
	data: DocumentData | undefined,
): ClassInfo | null {
	if (
		!data ||
		typeof data.name !== "string" ||
		data.name.length === 0 ||
		data.name.length > CLASS_NAME_MAX ||
		typeof data.createdBy !== "string"
	) {
		return null;
	}
	return { code, name: data.name, createdBy: data.createdBy };
}

export function parseClassMember(
	userId: string,
	data: DocumentData | undefined,
): ClassMember | null {
	if (
		!data ||
		typeof data.displayName !== "string" ||
		data.displayName.length === 0 ||
		typeof data.avatar !== "string" ||
		!isCount(data.xpWeek) ||
		typeof data.weekStart !== "string" ||
		!DATE_KEY.test(data.weekStart)
	) {
		return null;
	}
	return {
		userId,
		displayName: data.displayName,
		avatar: data.avatar,
		xpWeek: data.xpWeek,
		weekStart: data.weekStart,
	};
}

export async function loadClass(
	db: Firestore,
	code: string,
): Promise<ClassInfo | null> {
	if (!isClassCode(code)) return null;
	const snapshot = await getDocFromServer(doc(db, "classes", code));
	return snapshot.exists() ? parseClassInfo(code, snapshot.data()) : null;
}

export async function loadClassMembers(
	db: Firestore,
	code: string,
): Promise<ClassMember[]> {
	if (!isClassCode(code)) return [];
	const snapshot = await getDocsFromServer(
		collection(db, "classes", code, "members"),
	);
	return snapshot.docs.flatMap((document) => {
		const member = parseClassMember(document.id, document.data());
		return member ? [member] : [];
	});
}

function isValidClassProfile(profile: ClassProfile): boolean {
	return (
		profile.displayName.trim().length > 0 &&
		profile.displayName.length <= CLASS_NAME_MAX &&
		profile.avatar.length > 0
	);
}

// Ob prestopu v drug razred počistimo staro članstvo.
function removeOldMembership(
	transaction: Transaction,
	db: Firestore,
	oldCode: string | null,
	nextCode: string,
	userId: string,
): Promise<void> | null {
	if (!oldCode || oldCode === nextCode) return null;
	const previous = doc(db, "classes", oldCode, "members", userId);
	return transaction.get(previous).then((snapshot) => {
		if (snapshot.exists()) transaction.delete(previous);
	});
}

export async function createClass(
	db: Firestore,
	user: { id: string } & ClassProfile,
	rawName: string,
): Promise<string> {
	const name = rawName.trim();
	if (name.length === 0 || name.length > CLASS_NAME_MAX) {
		throw new Error("invalid-name");
	}
	if (!isValidClassProfile(user)) throw new Error("invalid-profile");

	const userReference = doc(db, "users", user.id);
	const weekStart = getWeekStart(new Date());

	for (let attempt = 0; attempt < 5; attempt++) {
		const code = generateClassCode();
		try {
			await runTransaction(db, async (transaction) => {
				const classReference = doc(db, "classes", code);
				if ((await transaction.get(classReference)).exists()) {
					throw new Error("class-code-taken");
				}
				const userSnapshot = await transaction.get(userReference);
				const oldCode = parseClassCode(userSnapshot.data()?.classCode);
				const removal = removeOldMembership(
					transaction,
					db,
					oldCode,
					code,
					user.id,
				);
				if (removal) await removal;

				transaction.set(classReference, {
					name,
					createdBy: user.id,
					createdAt: serverTimestamp(),
				});
				transaction.set(
					userReference,
					{ classCode: code },
					{ merge: true },
				);
				transaction.set(doc(db, "classes", code, "members", user.id), {
					displayName: user.displayName,
					avatar: user.avatar,
					xpWeek: 0,
					weekStart,
					joinedAt: serverTimestamp(),
					updatedAt: serverTimestamp(),
				});
			});
			return code;
		} catch (error) {
			if (
				error instanceof Error &&
				error.message === "class-code-taken"
			) {
				continue;
			}
			throw error;
		}
	}
	throw new Error("class-code-taken");
}

export async function joinClass(
	db: Firestore,
	user: { id: string } & ClassProfile,
	rawCode: string,
): Promise<string> {
	const code = normalizeClassCode(rawCode);
	if (!isClassCode(code)) throw new Error("invalid-code");
	if (!isValidClassProfile(user)) throw new Error("invalid-profile");

	const classReference = doc(db, "classes", code);
	const userReference = doc(db, "users", user.id);
	const memberReference = doc(db, "classes", code, "members", user.id);
	const weekStart = getWeekStart(new Date());

	await runTransaction(db, async (transaction) => {
		if (!(await transaction.get(classReference)).exists()) {
			throw new Error("class-not-found");
		}
		const userSnapshot = await transaction.get(userReference);
		const oldCode = parseClassCode(userSnapshot.data()?.classCode);
		const memberSnapshot = await transaction.get(memberReference);
		const removal = removeOldMembership(
			transaction,
			db,
			oldCode,
			code,
			user.id,
		);
		if (removal) await removal;

		transaction.set(userReference, { classCode: code }, { merge: true });
		if (memberSnapshot.exists()) {
			// Ponovna pridružitev ohrani že zbrane XP tega tedna.
			transaction.set(
				memberReference,
				{
					displayName: user.displayName,
					avatar: user.avatar,
					updatedAt: serverTimestamp(),
				},
				{ merge: true },
			);
			return;
		}
		transaction.set(memberReference, {
			displayName: user.displayName,
			avatar: user.avatar,
			xpWeek: 0,
			weekStart,
			joinedAt: serverTimestamp(),
			updatedAt: serverTimestamp(),
		});
	});
	return code;
}

export async function leaveClass(
	db: Firestore,
	userId: string,
	rawCode: string,
): Promise<void> {
	const code = normalizeClassCode(rawCode);
	if (!isClassCode(code)) throw new Error("invalid-code");
	const userReference = doc(db, "users", userId);
	const memberReference = doc(db, "classes", code, "members", userId);

	await runTransaction(db, async (transaction) => {
		const userSnapshot = await transaction.get(userReference);
		if (parseClassCode(userSnapshot.data()?.classCode) !== code) {
			throw new Error("not-in-class");
		}
		if ((await transaction.get(memberReference)).exists()) {
			transaction.delete(memberReference);
		}
		transaction.update(userReference, { classCode: deleteField() });
	});
}

// Ob spremembi imena ali avatarja uskladimo še javni zapis na lestvici.
export async function syncClassMemberProfile(
	db: Firestore,
	userId: string,
	classCode: string,
	profile: ClassProfile,
): Promise<void> {
	if (!isClassCode(classCode) || !isValidClassProfile(profile)) return;
	const memberReference = doc(db, "classes", classCode, "members", userId);
	await runTransaction(db, async (transaction) => {
		if (!(await transaction.get(memberReference)).exists()) return;
		transaction.set(
			memberReference,
			{
				displayName: profile.displayName,
				avatar: profile.avatar,
				updatedAt: serverTimestamp(),
			},
			{ merge: true },
		);
	});
}

// XP te igre dodamo tednu v članskem zapisu. Če članstva ni, igre ne blokiramo.
export async function recordClassXp(
	transaction: Transaction,
	db: Firestore,
	userId: string,
	userData: DocumentData,
	xpGained: number,
	now: Date,
): Promise<void> {
	if (xpGained <= 0) return;
	const classCode = parseClassCode(userData.classCode);
	if (!classCode) return;
	const memberReference = doc(db, "classes", classCode, "members", userId);
	const snapshot = await transaction.get(memberReference);
	if (!snapshot.exists()) return;
	const previous = parseClassMember(userId, snapshot.data());
	if (!previous) return;

	const weekStart = getWeekStart(now);
	const xpWeek =
		(previous.weekStart === weekStart ? previous.xpWeek : 0) + xpGained;
	const data: DocumentData = { xpWeek, weekStart, updatedAt: now };
	if (
		typeof userData.displayName === "string" &&
		userData.displayName.length > 0
	) {
		data.displayName = userData.displayName;
	}
	if (typeof userData.avatar === "string" && userData.avatar.length > 0) {
		data.avatar = userData.avatar;
	}
	transaction.set(memberReference, data, { merge: true });
}
