import { Link } from "react-router";
import { openmoji } from "../../data/images";
import { getDueItems } from "../../game/review";
import { useProgress } from "../../hooks/useProgress";
import { useReviewItems } from "../../hooks/useReviewItems";
import { plural } from "../../utils/plural";
import "./ReviewList.css";

function formatDate(date: Date) {
	return date.toLocaleDateString("sl-SI", { day: "numeric", month: "long" });
}

// Kartica na začetni strani: koliko besed je danes na vrsti za ponavljanje
function ReviewCard() {
	const { user } = useProgress();
	const { items, error } = useReviewItems(user?.id);
	if (!user || error) return null;

	const now = new Date();
	const due = items ? getDueItems(items, now) : [];
	const next = items
		?.filter((item) => item.dueAt > now)
		.sort((a, b) => a.dueAt.getTime() - b.dueAt.getTime())[0];

	return (
		<div className="card review-card">
			<h2 className="card__label">Ponovi</h2>
			{items === null ? (
				<p role="status">Nalaganje…</p>
			) : due.length > 0 ? (
				<>
					<p className="review-card__count">
						<img
							src={openmoji("1F501")}
							alt=""
							width={36}
							height={36}
						/>
						{plural(due.length, [
							"beseda",
							"besedi",
							"besede",
							"besed",
						])}{" "}
						za danes
					</p>
					<Link
						className="start-button review-card__start"
						data-ui-sound
						to="/ponovi"
					>
						Ponovi zdaj
					</Link>
				</>
			) : (
				<p className="review-card__empty">
					{next
						? `Za danes je vse ponovljeno. Naslednja ponovitev bo ${formatDate(next.dueAt)}.`
						: "Ko se v igri zmotiš, se besede pojavijo tukaj."}
				</p>
			)}
		</div>
	);
}

export default ReviewCard;
