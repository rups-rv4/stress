// Izbira videza mora veljati že pred prvim izrisom, zato je ta skripta
// naložena sinhrono v <head> in ne kot modul.
// Ključ mora biti enak kot v src/theme/colorMode.ts.
try {
	const stored = localStorage.getItem("stress.color-mode");
	const mode =
		stored === "light" || stored === "dark" || stored === "system"
			? stored
			: "system";
	const dark =
		mode === "dark" ||
		(mode === "system" &&
			matchMedia("(prefers-color-scheme: dark)").matches);
	document.documentElement.dataset.mode = dark ? "dark" : "light";
	document.documentElement.style.colorScheme = dark ? "dark" : "light";
} catch {
	// Če localStorage ni na voljo, ostane svetli način.
}
