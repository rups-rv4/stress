import { initializeApp } from "firebase/app";
import { connectAuthEmulator, getAuth } from "firebase/auth";
import { connectFirestoreEmulator, getFirestore } from "firebase/firestore";

const emulatorSetting = import.meta.env.VITE_USE_FIREBASE_EMULATORS;
if (emulatorSetting !== "true" && emulatorSetting !== "false") {
	throw new Error("VITE_USE_FIREBASE_EMULATORS must be true or false.");
}
const useEmulators = emulatorSetting === "true";

const firebaseConfig = {
	apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
	authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
	projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
	storageBucket: import.meta.env.VITE_FIREBASE_STORAGE_BUCKET,
	messagingSenderId: import.meta.env.VITE_FIREBASE_MESSAGING_SENDER_ID,
	appId: import.meta.env.VITE_FIREBASE_APP_ID,
};

if (!useEmulators) {
	const missing = [
		["VITE_FIREBASE_API_KEY", firebaseConfig.apiKey],
		["VITE_FIREBASE_AUTH_DOMAIN", firebaseConfig.authDomain],
		["VITE_FIREBASE_PROJECT_ID", firebaseConfig.projectId],
		["VITE_FIREBASE_STORAGE_BUCKET", firebaseConfig.storageBucket],
		["VITE_FIREBASE_MESSAGING_SENDER_ID", firebaseConfig.messagingSenderId],
		["VITE_FIREBASE_APP_ID", firebaseConfig.appId],
	]
		.filter(([, value]) => !value)
		.map(([name]) => name);
	if (missing.length > 0) {
		throw new Error(
			`Manjkajoče Firebase nastavitve: ${missing.join(", ")}`,
		);
	}
}

export const app = initializeApp(
	useEmulators
		? {
				apiKey: "demo-api-key",
				projectId: "demo-stress",
				authDomain: "demo-stress.firebaseapp.com",
			}
		: firebaseConfig,
);
export const auth = getAuth(app);
export const db = getFirestore(app);

if (useEmulators) {
	connectAuthEmulator(auth, "http://127.0.0.1:9099", {
		disableWarnings: true,
	});
	connectFirestoreEmulator(db, "127.0.0.1", 8080);
}
