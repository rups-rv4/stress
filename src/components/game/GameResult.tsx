import "./Game.css";
import type { LessonStars } from "../../models/game";
import TobiBubble from "../mascot/TobiBubble";
import { RewardIcon } from "../icons";
import { plural } from "../../utils/plural";

interface GameResultProps {
	title: string;
	heading?: string;
	tobiMessage?: string;
	stars: LessonStars | null;
	shellsGained?: number;
	xpGained?: number;
	firstTryCorrect: number | null;
	total: number;
	turns?: number;
	onReplay: () => void;
	onBack: () => void;
	backLabel?: string;
}

const MESSAGES: Record<LessonStars, string> = {
	1: "Dobro. Z vajo bo še bolje.",
	2: "Zelo dobro.",
	3: "Odlično.",
};

// Zaslon po koncu igre
function GameResult({
	title,
	heading = "Igra končana!",
	tobiMessage,
	stars,
	shellsGained,
	xpGained,
	firstTryCorrect,
	total,
	turns,
	onReplay,
	onBack,
	backLabel = "Nazaj na lekcijo",
}: GameResultProps) {
	const isMemory = turns !== undefined;

	return (
		<section className="game-result" aria-live="polite">
			<p className="game-result__eyebrow">{title}</p>
			<h1 className="game-result__title">{heading}</h1>

			{isMemory ? (
				<dl className="game-result__turns">
					<dt>Število potez</dt>
					<dd>{turns}</dd>
				</dl>
			) : (
				stars !== null && (
					<span
						className="game-result__stars"
						aria-label={`${stars} od 3 zvezdic`}
					>
						{[1, 2, 3].map((n) => (
							<span
								key={n}
								className={
									n <= stars
										? "game-result__star"
										: "game-result__star game-result__star--off"
								}
								aria-hidden="true"
							>
								★
							</span>
						))}
					</span>
				)
			)}

			<div className="game-result__tobi">
				<TobiBubble
					mood={stars === 1 ? "happy" : "cheer"}
					message={
						tobiMessage ??
						(isMemory
							? "Vsi pari so najdeni."
							: stars !== null
								? MESSAGES[stars]
								: "Igra končana.")
					}
				/>
			</div>

			{!isMemory && firstTryCorrect !== null && (
				<p className="game-result__score">
					Pravilni odgovori: {firstTryCorrect} / {total}
				</p>
			)}

			{(shellsGained !== undefined || xpGained !== undefined) && (
				<div className="game-result__rewards">
					{shellsGained !== undefined && (
						<p className="game-result__shells">
							<RewardIcon kind="shell" />
							<span>
								+
								{plural(shellsGained, [
									"školjka",
									"školjki",
									"školjke",
									"školjk",
								])}
							</span>
						</p>
					)}
					{xpGained !== undefined && (
						<p className="game-result__shells game-result__xp">
							+{xpGained} XP
						</p>
					)}
				</div>
			)}

			<div className="game-result__actions">
				<button
					type="button"
					className="game-result__replay"
					data-ui-sound
					onClick={onReplay}
				>
					Igraj ponovno
				</button>
				<button
					type="button"
					className="game-result__back"
					data-ui-sound
					onClick={onBack}
				>
					{backLabel}
				</button>
			</div>
		</section>
	);
}

export default GameResult;
