import { useState } from "react";
import { wordsById } from "../../data";
import { useProgress } from "../../hooks/useProgress";
import type { GameMistake } from "../../models/mistake";
import { addWordsToReview } from "../../services/review";
import { plural } from "../../utils/plural";
import "./MistakeReview.css";

interface MistakeReviewProps {
	mistakes: GameMistake[];
	lessonId?: string;
}

type SaveStatus = "idle" | "saving" | "saved" | "error";

function MistakeReview({ mistakes, lessonId }: MistakeReviewProps) {
	const { user } = useProgress();
	const [status, setStatus] = useState<SaveStatus>("idle");

	if (mistakes.length === 0) {
		return (
			<section className="mistakes mistakes--none">
				<p>Brez napak. Odlično!</p>
			</section>
		);
	}

	const wordIds = [
		...new Set(
			mistakes.flatMap((mistake) =>
				mistake.wordId && wordsById.has(mistake.wordId)
					? [mistake.wordId]
					: [],
			),
		),
	];

	async function handleAdd() {
		if (!user || !lessonId || status === "saving") return;
		setStatus("saving");
		try {
			await addWordsToReview(user.id, wordIds, lessonId);
			setStatus("saved");
		} catch {
			setStatus("error");
		}
	}

	return (
		<section className="mistakes" aria-labelledby="mistakes-title">
			<h2 className="mistakes__title" id="mistakes-title">
				Kje si se zmotil
			</h2>
			<ul className="mistakes__list">
				{mistakes.map((mistake) => {
					const word = mistake.wordId
						? wordsById.get(mistake.wordId)
						: undefined;
					return (
						<li key={mistake.id} className="mistake">
							<p className="mistake__prompt" lang="en">
								{mistake.prompt}
							</p>
							<p className="mistake__answer">
								<span className="mistake__label">
									Tvoj odgovor:
								</span>{" "}
								<del className="mistake__given">
									{mistake.given}
								</del>
							</p>
							<p className="mistake__answer">
								<span className="mistake__label">
									Pravilno:
								</span>{" "}
								<b className="mistake__correct">
									{mistake.correct}
								</b>
							</p>
							{word?.exampleEn &&
								word.exampleEn !== mistake.correct && (
									<p className="mistake__example">
										<span className="mistake__label">
											Primer:
										</span>{" "}
										<i lang="en">{word.exampleEn}</i>
									</p>
								)}
						</li>
					);
				})}
			</ul>

			{lessonId && wordIds.length > 0 && (
				<div className="mistakes__review">
					{status === "saved" ? (
						<p className="mistakes__saved" role="status">
							Besede so dodane v ponavljanje. Najdeš jih na svojem
							profilu.
						</p>
					) : (
						<button
							type="button"
							className="game-retry mistakes__add"
							data-ui-sound
							disabled={status === "saving"}
							onClick={() => void handleAdd()}
						>
							{status === "saving"
								? "Dodajanje…"
								: `Dodaj v ponavljanje (${plural(
										wordIds.length,
										["beseda", "besedi", "besede", "besed"],
									)})`}
						</button>
					)}
					{status === "error" && (
						<p className="auth-error" role="alert">
							Besed ni bilo mogoče dodati. Poskusi znova.
						</p>
					)}
				</div>
			)}
		</section>
	);
}

export default MistakeReview;
