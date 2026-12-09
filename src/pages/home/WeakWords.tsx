import { Link } from "react-router";
import { wordsById } from "../../data";
import { getDueItems, type ReviewItem } from "../../game/review";
import { useReviewItems } from "../../hooks/useReviewItems";
import { plural } from "../../utils/plural";

const SHOWN_WORDS = 6;

const STEP_LABELS = ["Šibka", "Utrjuješ", "Skoraj znaš", "Skoraj znaš"];

function formatDate(date: Date) {
	return date.toLocaleDateString("sl-SI", { day: "numeric", month: "long" });
}

// Besede s seznama za ponavljanje, najprej tiste z najmanj pravilnimi ponovitvami
function sortWeakest(items: ReviewItem[]) {
	return [...items].sort(
		(a, b) => a.step - b.step || a.dueAt.getTime() - b.dueAt.getTime(),
	);
}

function WeakWords({ uid }: { uid: string }) {
	const { items, error } = useReviewItems(uid);
	if (error) return null;

	const now = new Date();
	const due = items ? getDueItems(items, now) : [];
	const weakest = items ? sortWeakest(items) : [];
	const next = items
		?.filter((item) => item.dueAt > now)
		.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())[0];

	return (
		<section className="card weak" aria-labelledby="weak-title">
			<h2 className="card__label" id="weak-title">
				Šibke besede
			</h2>
			{items === null ? (
				<p role="status">Nalaganje…</p>
			) : items.length === 0 ? (
				<p className="weak__empty">
					Ko se v igri zmotiš, se besede pojavijo tukaj.
				</p>
			) : (
				<>
					<ul className="weak__list">
						{weakest.slice(0, SHOWN_WORDS).map((item) => {
							const word = wordsById.get(item.wordId);
							if (!word) return null;
							return (
								<li key={item.wordId} className="weak__word">
									<span>
										<span className="weak__en" lang="en">
											{word.en}
										</span>
										<span className="weak__sl">
											{word.sl}
										</span>
									</span>
									<span
										className={`weak__step weak__step--${Math.min(item.step, 2)}`}
									>
										{STEP_LABELS[item.step] ??
											STEP_LABELS[0]}
									</span>
								</li>
							);
						})}
					</ul>
					{items.length > SHOWN_WORDS && (
						<Link data-ui-sound className="weak__more" to="/profil">
							Vse besede ({items.length})
						</Link>
					)}
					{due.length > 0 ? (
						<Link
							data-ui-sound
							className="start-button weak__start"
							to="/ponovi"
						>
							Ponovi{" "}
							{plural(due.length, [
								"besedo",
								"besedi",
								"besede",
								"besed",
							])}
						</Link>
					) : (
						next && (
							<p className="weak__empty">
								Za danes je vse ponovljeno. Naslednja ponovitev
								bo {formatDate(next.dueAt)}.
							</p>
						)
					)}
				</>
			)}
		</section>
	);
}

export default WeakWords;
