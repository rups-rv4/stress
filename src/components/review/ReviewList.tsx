import { useState } from "react";
import { wordsById } from "../../data";
import { isDue, type ReviewItem } from "../../game/review";
import { useReviewItems } from "../../hooks/useReviewItems";
import { removeWordFromReview } from "../../services/review";
import "./ReviewList.css";

interface ReviewListProps {
	uid: string;
}

function formatDue(item: ReviewItem, now: Date) {
	if (isDue(item, now)) return "Na vrsti danes";
	return `Naslednja ponovitev: ${item.dueAt.toLocaleDateString("sl-SI", {
		day: "numeric",
		month: "long",
	})}`;
}

// Vse besede v ponavljanju z datumom naslednje ponovitve
function ReviewList({ uid }: ReviewListProps) {
	const { items, setItems, error } = useReviewItems(uid);
	const [removeError, setRemoveError] = useState(false);
	const now = new Date();

	async function handleRemove(wordId: string) {
		try {
			await removeWordFromReview(uid, wordId);
			setItems(
				(list) =>
					list?.filter((item) => item.wordId !== wordId) ?? null,
			);
		} catch {
			setRemoveError(true);
		}
	}

	const sorted = [...(items ?? [])].sort(
		(a, b) => a.dueAt.getTime() - b.dueAt.getTime(),
	);

	return (
		<section className="review" aria-labelledby="review-title">
			<h2 className="review__title" id="review-title">
				Za ponavljanje
			</h2>
			{(error || removeError) && (
				<p className="auth-error" role="alert">
					Seznama ni bilo mogoče naložiti ali spremeniti.
				</p>
			)}
			{items === null && !error && <p role="status">Nalaganje…</p>}
			{items?.length === 0 && (
				<p className="review__empty">
					Ko se v igri zmotiš, se besede pojavijo tukaj.
				</p>
			)}
			{sorted.length > 0 && (
				<ul className="review__list">
					{sorted.map((item) => {
						const word = wordsById.get(item.wordId);
						if (!word) return null;
						return (
							<li key={word.id} className="review__item">
								<span className="review__text">
									<span>
										<b lang="en">{word.en}</b> · {word.sl}
									</span>
									{word.exampleEn && (
										<i
											lang="en"
											className="review__example"
										>
											{word.exampleEn}
										</i>
									)}
									<span className="review__due">
										{formatDue(item, now)}
									</span>
								</span>
								<button
									type="button"
									className="review__remove"
									data-ui-sound
									aria-label={`Znam: odstrani ${word.en} iz ponavljanja`}
									onClick={() => void handleRemove(word.id)}
								>
									Znam
								</button>
							</li>
						);
					})}
				</ul>
			)}
		</section>
	);
}

export default ReviewList;
