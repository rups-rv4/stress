import { FirebaseError } from "firebase/app";
import {
	createUserWithEmailAndPassword,
	signInWithEmailAndPassword,
	signOut,
	updateProfile,
	type User,
} from "firebase/auth";
import {
	doc,
	runTransaction,
	serverTimestamp,
	updateDoc,
} from "firebase/firestore";
import { AVATARS, isAvatarUnlocked } from "../data/avatars";
import { auth, db } from "../firebase";
import { parseClassCode } from "../game/class";
import {
	getTotalStars,
	type LoadedUserProfile,
	type User as AppUser,
	type UserProfile,
} from "../models/user";
import { loadChallengeRecords } from "../services/challenge";
import { syncClassMemberProfile } from "../services/class";
import { loadLearningState, setOnboardingStatus } from "../services/learning";
import { DEFAULT_COLOR_MODE, isColorMode } from "../theme/colorMode";
import { loadLessonProgress } from "../services/progress";
import { loadShop } from "../services/shop";

export async function ensureUserProfile(
	user: User,
	newProfile?: Omit<UserProfile, "colorMode" | "hideMascot">,
): Promise<LoadedUserProfile> {
	const reference = doc(db, "users", user.uid);

	return runTransaction(db, async (transaction) => {
		const snapshot = await transaction.get(reference);
		if (snapshot.exists()) {
			const data = snapshot.data();
			// starejši računi nimajo vseh polj
			return {
				firstName: (data.firstName as string | undefined) ?? "",
				lastName: (data.lastName as string | undefined) ?? "",
				displayName: (data.displayName as string | undefined) ?? "",
				avatar: (data.avatar as string | undefined) ?? AVATARS[0].id,
				hideMascot: data.hideMascot === true,
				colorMode: isColorMode(data.colorMode)
					? data.colorMode
					: DEFAULT_COLOR_MODE,
				classCode: parseClassCode(data.classCode),
			};
		}

		const profile: LoadedUserProfile = {
			firstName: "",
			lastName: "",
			displayName: user.displayName || "",
			avatar: AVATARS[0].id,
			...newProfile,
			hideMascot: false,
			colorMode: DEFAULT_COLOR_MODE,
			classCode: null,
		};
		transaction.set(reference, {
			firstName: profile.firstName,
			lastName: profile.lastName,
			displayName: profile.displayName,
			avatar: profile.avatar,
			hideMascot: profile.hideMascot,
			colorMode: profile.colorMode,
			createdAt: serverTimestamp(),
		});
		return profile;
	});
}

export async function loadUser(user: User): Promise<AppUser> {
	const profile = await ensureUserProfile(user);
	const lessonProgress = await loadLessonProgress(db, user.uid);
	const shop = await loadShop(user.uid);
	const learning = await loadLearningState(user.uid);
	const challengeRecords = await loadChallengeRecords(db, user.uid);

	return {
		...profile,
		...shop,
		...learning,
		id: user.uid,
		email: user.email ?? "",
		lessonProgress,
		challengeRecords,
	};
}

export async function register(
	profile: Omit<UserProfile, "colorMode" | "hideMascot">,
	email: string,
	password: string,
) {
	const { user } = await createUserWithEmailAndPassword(
		auth,
		email.trim(),
		password,
	);
	await updateProfile(user, { displayName: profile.displayName });
	await ensureUserProfile(user, profile);
	// uvod se prikaže samo novim računom
	await setOnboardingStatus(user.uid, "pending");
}

export async function updateUser(user: User, profile: UserProfile) {
	const current = await ensureUserProfile(user);

	if (profile.avatar !== current.avatar) {
		const lessonProgress = await loadLessonProgress(db, user.uid);
		const totalStars = getTotalStars({ lessonProgress });
		const avatar = AVATARS.find((a) => a.id === profile.avatar);
		if (!avatar || !isAvatarUnlocked(avatar, totalStars)) {
			throw new Error("avatar-locked");
		}
	}

	await updateDoc(doc(db, "users", user.uid), { ...profile });
	// uporabniško ime je shranjeno tudi v Firebase Auth
	if (user.displayName !== profile.displayName) {
		await updateProfile(user, { displayName: profile.displayName });
	}
	// Ime in avatar na lestvici razreda sta samo prikazna; ne blokirata shranjevanja.
	if (current.classCode) {
		try {
			await syncClassMemberProfile(
				db,
				user.uid,
				current.classCode,
				profile,
			);
		} catch {
			// Lestvica se osveži ob naslednji igri.
		}
	}
}

export async function logIn(email: string, password: string) {
	await signInWithEmailAndPassword(auth, email.trim(), password);
}

export function logOut() {
	return signOut(auth);
}

export function getAuthErrorMessage(error: unknown): string {
	if (!(error instanceof FirebaseError)) {
		return "Prišlo je do napake. Poskusi znova.";
	}

	switch (error.code) {
		case "auth/invalid-credential":
		case "auth/user-not-found":
		case "auth/wrong-password":
			return "E-poštni naslov ali geslo ni pravilno.";
		case "auth/email-already-in-use":
			return "Račun s tem e-poštnim naslovom že obstaja. Poskusi se prijaviti.";
		case "auth/invalid-email":
			return "Vnesi veljaven e-poštni naslov.";
		case "auth/weak-password":
		case "auth/password-does-not-meet-requirements":
			return "Izberi močnejše geslo, ki izpolnjuje zahteve za račun.";
		case "auth/too-many-requests":
			return "Preveč poskusov. Malo počakaj in poskusi znova.";
		case "auth/network-request-failed":
		case "unavailable":
			return "Povezava ni uspela. Preveri internetno povezavo in poskusi znova.";
		case "auth/user-disabled":
			return "Ta račun je onemogočen.";
		default:
			return "Zahteve ni bilo mogoče dokončati. Poskusi znova.";
	}
}
