// Preveri kontrast barvnih tokenov po WCAG 2.2:
// - besedilo: vsaj 4,5:1,
// - ikone in obrobe kontrolnikov: vsaj 3:1.
// CSS razčleni PostCSS, razmerja izračuna Culori (wcagContrast).
import { readFile } from "node:fs/promises";
import { wcagContrast } from "culori";
import postcss from "postcss";

const root = new URL("../", import.meta.url);
const files = ["src/styles/theme.css", "src/styles/themes.css"];
const source = (
	await Promise.all(
		files.map((file) => readFile(new URL(file, root), "utf8")),
	)
).join("\n");

// Zberi token-e iz :root in predogledov tem v trgovini.
const blocks = new Map();
postcss.parse(source, { from: "design-tokens.css" }).walkRules((rule) => {
	for (const rawSelector of rule.selectors) {
		const selector = rawSelector.trim().replace(/\s+/g, " ");
		if (
			!selector.startsWith(":root") &&
			!selector.startsWith("[data-theme-preview")
		) {
			continue;
		}

		const tokens = blocks.get(selector) ?? {};
		rule.walkDecls(/^--/, (declaration) => {
			tokens[declaration.prop] = declaration.value;
		});
		blocks.set(selector, tokens);
	}
});

function scopeFor(theme, mode) {
	const selectors = [":root"];
	if (mode === "dark") selectors.push(':root[data-mode="dark"]');
	if (theme !== "ocean") selectors.push(`:root[data-theme="${theme}"]`);
	if (mode === "dark" && theme !== "ocean") {
		selectors.push(`:root[data-mode="dark"][data-theme="${theme}"]`);
	}

	const scope = {};
	for (const selector of selectors) {
		Object.assign(scope, blocks.get(selector) ?? {});
	}
	return scope;
}

function resolve(name, scope, depth = 0) {
	const key = name.startsWith("--") ? name : `--${name}`;
	const value = scope[key];
	if (!value) throw new Error(`Manjka token ${key}`);
	if (!value.includes("var(")) return value;
	if (depth > 10) throw new Error(`Krožen sklic pri ${key}`);

	return value.replace(/var\((--[\w-]+)\)/g, (_, token) =>
		resolve(token, scope, depth + 1),
	);
}

function contrast(first, second) {
	return wcagContrast(first, second);
}

const TEXT_PAIRS = [
	["ink", "bg"],
	["ink", "paper"],
	["paper", "ink"],
	["ink", "sea-soft"],
	["ink", "sun-soft"],
	["ink", "leaf-soft"],
	["ink", "berry-soft"],
	["muted", "bg"],
	["muted", "paper"],
	["muted", "sea-soft"],
	["muted", "sun-soft"],
	["muted", "leaf-soft"],
	["muted", "berry-soft"],
	["sea", "bg"],
	["sea", "paper"],
	["sea", "sea-soft"],
	["leaf", "bg"],
	["leaf", "paper"],
	["leaf", "leaf-soft"],
	["berry", "bg"],
	["berry", "paper"],
	["berry", "berry-soft"],
	["on-sea", "sea"],
	["on-leaf", "leaf"],
	["on-berry", "berry"],
];

const UI_PAIRS = [
	["sun", "paper", 3],
	["sun", "bg", 3],
	["control-border", "paper", 3],
	["control-border", "bg", 3],
];

const themes = ["ocean", "lagoon", "tropical", "coral", "sunset", "deep"];
const modes = ["light", "dark"];
let failures = 0;

for (const mode of modes) {
	for (const theme of themes) {
		const scope = scopeFor(theme, mode);
		const textResults = [];
		const uiResults = [];
		for (const [foreground, background] of TEXT_PAIRS) {
			textResults.push({
				label: `${foreground} / ${background}`,
				ratio: contrast(
					resolve(foreground, scope),
					resolve(background, scope),
				),
				minimum: 4.5,
			});
		}
		for (const [foreground, background, minimum] of UI_PAIRS) {
			uiResults.push({
				label: `${foreground} / ${background}`,
				ratio: contrast(
					resolve(foreground, scope),
					resolve(background, scope),
				),
				minimum,
			});
		}

		const failed = [...textResults, ...uiResults].filter(
			(result) => result.ratio < result.minimum,
		);
		failures += failed.length;
		const lowestText = textResults.reduce((lowest, result) =>
			result.ratio < lowest.ratio ? result : lowest,
		);
		const lowestUi = uiResults.reduce((lowest, result) =>
			result.ratio < lowest.ratio ? result : lowest,
		);
		console.log(
			`${mode.padEnd(5)} ${theme.padEnd(9)} besedilo ${lowestText.ratio.toFixed(2)}:1 (${lowestText.label}), UI ${lowestUi.ratio.toFixed(2)}:1 (${lowestUi.label})${failed.length ? " — NAPAKA" : ""}`,
		);
		for (const result of failed) {
			console.log(
				`  ✗ ${result.label}: ${result.ratio.toFixed(2)}:1 < ${result.minimum}:1`,
			);
		}
	}
}

if (failures > 0) {
	console.error(`\n${failures} parov ne dosega WCAG AA.`);
	process.exit(1);
}

console.log("\nVsi preverjeni pari dosegajo WCAG AA.");
