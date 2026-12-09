import { useEffect, useState } from "react";
import { wordsById } from "../../data";
import type { Word } from "../../models/word";
import { loadReviewWordIds, removeWordFromReview } from "../../services/review";
import "./ReviewList.css";

interface ReviewListProps {
	uid: string;
}

// Besede, ki jih je uporabnik po igri dodal v ponavljanje
function ReviewList({ uid }: ReviewListProps) {
	const [words, setWords] = useState<Word[] | null>(null);
	const [error, setError] = useState(false);

	useEffect(() => {
		let active = true;
		loadReviewWordIds(uid)
			.then((ids) => {
				if (!active) return;
				setWords(
					ids
						.map((id) => wordsById.get(id))
						.filter((word): word is Word => word !== undefined),
				);
			})
			.catch(() => {
				if (active) setError(true);
			});
		return () => {
			active = false;
		};
	}, [uid]);

	async function handleRemove(word: Word) {
		try {
			await removeWordFromReview(uid, word.id);
			setWords((list) => list?.filter((w) => w.id !== word.id) ?? null);
		} catch {
			setError(true);
		}
	}

	return (
		<section className="review" aria-labelledby="review-title">
			<h2 className="review__title" id="review-title">
				Za ponavljanje
			</h2>
			{error && (
				<p className="auth-error" role="alert">
					Seznama ni bilo mogoče naložiti ali spremeniti.
				</p>
			)}
			{words === null && !error && <p role="status">Nalaganje…</p>}
			{words?.length === 0 && (
				<p className="review__empty">
					Ko se v igri zmotiš, lahko besede dodaš sem.
				</p>
			)}
			{words && words.length > 0 && (
				<ul className="review__list">
					{words.map((word) => (
						<li key={word.id} className="review__item">
							<span className="review__text">
								<span>
									<b lang="en">{word.en}</b> · {word.sl}
								</span>
								{word.exampleEn && (
									<i lang="en" className="review__example">
										{word.exampleEn}
									</i>
								)}
							</span>
							<button
								type="button"
								className="review__remove"
								data-ui-sound
								aria-label={`Znam: odstrani ${word.en} iz ponavljanja`}
								onClick={() => void handleRemove(word)}
							>
								Znam
							</button>
						</li>
					))}
				</ul>
			)}
		</section>
	);
}

export default ReviewList;
