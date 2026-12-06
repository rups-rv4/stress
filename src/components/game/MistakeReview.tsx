import { useCallback, useEffect, useRef, useState } from "react";
import { wordsById } from "../../data";
import { useProgress } from "../../hooks/useProgress";
import type { GameMistake } from "../../models/mistake";
import { scheduleMistakes } from "../../services/review";
import { plural } from "../../utils/plural";
import "./MistakeReview.css";

interface MistakeReviewProps {
	mistakes: GameMistake[];
	lessonId?: string;
}

type SaveStatus = "saving" | "saved" | "error";

function MistakeReview({ mistakes, lessonId }: MistakeReviewProps) {
	const { user } = useProgress();
	const [status, setStatus] = useState<SaveStatus>("saving");
	const scheduled = useRef(false);

	const wordIds = [
		...new Set(
			mistakes.flatMap((mistake) =>
				mistake.wordId && wordsById.has(mistake.wordId)
					? [mistake.wordId]
					: [],
			),
		),
	];
	const wordKey = wordIds.join(",");
	const canSchedule = Boolean(user && lessonId && wordIds.length > 0);

	const schedule = useCallback(async () => {
		if (!user || !lessonId) return;
		setStatus("saving");
		try {
			await scheduleMistakes(user.id, wordKey.split(","), lessonId);
			setStatus("saved");
		} catch {
			setStatus("error");
		}
	}, [user, lessonId, wordKey]);

	useEffect(() => {
		if (!canSchedule || scheduled.current) return;
		scheduled.current = true;
		void schedule();
	}, [canSchedule, schedule]);

	if (mistakes.length === 0) {
		return (
			<section className="mistakes mistakes--none">
				<p>Brez napak. Odlično!</p>
			</section>
		);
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

			{canSchedule && (
				<div className="mistakes__review" role="status">
					{status === "saving" && (
						<p>Shranjujem besede za ponavljanje…</p>
					)}
					{status === "saved" && (
						<p className="mistakes__saved">
							{plural(wordIds.length, [
								"besedo",
								"besedi",
								"besede",
								"besed",
							])}{" "}
							boš ponovil jutri v razdelku Ponovi.
						</p>
					)}
					{status === "error" && (
						<>
							<p className="auth-error">
								Besed ni bilo mogoče shraniti za ponavljanje.
							</p>
							<button
								type="button"
								className="game-retry"
								data-ui-sound
								onClick={() => void schedule()}
							>
								Poskusi znova
							</button>
						</>
					)}
				</div>
			)}
		</section>
	);
}

export default MistakeReview;
