import { useEffect } from "react";
import {
	applyColorMode,
	writeStoredColorMode,
	type ColorMode,
} from "../theme/colorMode";

// Uporabi izbiro uporabnika in spremljaj sistemsko nastavitev, ko je izbrano
// "Sistem". Izbira se shrani lokalno, da velja tudi pred prijavo.
export function useColorMode(mode: ColorMode): void {
	useEffect(() => {
		const media = window.matchMedia("(prefers-color-scheme: dark)");
		const apply = () => applyColorMode(mode);

		apply();
		writeStoredColorMode(mode);

		if (mode !== "system") return;
		media.addEventListener("change", apply);
		return () => media.removeEventListener("change", apply);
	}, [mode]);
}
