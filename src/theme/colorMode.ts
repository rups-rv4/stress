import type { ColorMode } from "../models/user";

export type { ColorMode };

export const DEFAULT_COLOR_MODE: ColorMode = "system";

// Ključ mora biti enak kot v public/theme-init.js, kjer izbiro uporabimo
// še pred nalaganjem Reacta.
const STORAGE_KEY = "stress.color-mode";

export function isColorMode(value: unknown): value is ColorMode {
	return value === "light" || value === "dark" || value === "system";
}

export function readStoredColorMode(): ColorMode {
	try {
		const stored = window.localStorage.getItem(STORAGE_KEY);
		return isColorMode(stored) ? stored : DEFAULT_COLOR_MODE;
	} catch {
		return DEFAULT_COLOR_MODE;
	}
}

export function writeStoredColorMode(mode: ColorMode): void {
	try {
		window.localStorage.setItem(STORAGE_KEY, mode);
	} catch {
		// Zasebni način lahko prepove shranjevanje; izbira še vedno velja v seji.
	}
}

function systemPrefersDark(): boolean {
	return window.matchMedia("(prefers-color-scheme: dark)").matches;
}

export function resolveColorMode(mode: ColorMode): "light" | "dark" {
	if (mode === "system") return systemPrefersDark() ? "dark" : "light";
	return mode;
}

// Nastavi data-mode in color-scheme, da se temni način pozna tudi obrazcem
// in sistemskim kontrolnikom (drsniki, datum, izbira datotek).
export function applyColorMode(mode: ColorMode): void {
	const resolved = resolveColorMode(mode);
	document.documentElement.dataset.mode = resolved;
	document.documentElement.style.colorScheme = resolved;
}
