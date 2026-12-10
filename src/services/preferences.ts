import { doc, updateDoc } from "firebase/firestore";
import { db } from "../firebase";
import type { ColorMode } from "../models/user";

// Izbira videza je del uporabniškega profila, zato se sinhronizira med napravami.
export async function saveColorMode(
	userId: string,
	colorMode: ColorMode,
): Promise<void> {
	await updateDoc(doc(db, "users", userId), { colorMode });
}
