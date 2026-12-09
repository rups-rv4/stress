import { levels as levelData, wordsById } from "../../data";
import { getLessonGames } from "../../game/achievements";
import type { LessonEntry } from "../../game/overview";
import type { LessonProgress } from "../../models/user";

interface LessonDetailsProps {
	entry: LessonEntry;
	previous?: LessonEntry;
	progress?: LessonProgress;
	onOpen: (lessonId: string) => void;
}

const SHOWN_WORDS = 6;

function LessonDetails({
	entry,
	previous,
	progress,
	onOpen,
}: LessonDetailsProps) {
	const { lesson, status, stars } = entry;
	const games = getLessonGames(lesson);
	const played = games.filter((game) => progress?.games?.[game]).length;
	const level = levelData.find((l) => l.id === lesson.level);
	const words = lesson.content.wordIds
		.slice(0, SHOWN_WORDS)
		.flatMap((id) => wordsById.get(id)?.en ?? []);

	let state: string;
	if (status === "done") state = `Končana, ${stars} od 3 zvezdic`;
	else if (status === "locked")
		state = previous
			? `Odkleneš jo, ko končaš lekcijo ${previous.lesson.title}.`
			: "Zaklenjena";
	else if (played > 0) state = `Odigrane igre: ${played} / ${games.length}`;
	else state = "Naslednja na vrsti";

	const action =
		status === "done"
			? "Ponovi lekcijo"
			: played > 0
				? "Nadaljuj lekcijo"
				: "Začni lekcijo";

	return (
		<section
			className={`map-details map-details--${status}`}
			aria-live="polite"
			aria-label="Izbrana lekcija"
		>
			<span className="map-details__icon">
				<img src={lesson.icon} alt="" />
			</span>
			<div className="map-details__info">
				<p className="map-details__level">
					{lesson.level}. {level?.titleSl}
				</p>
				<h2 className="map-details__title">
					<span lang="en">{lesson.title}</span>
					<span className="map-details__subtitle">
						{lesson.titleSl}
					</span>
				</h2>
				<p className="map-details__state">
					{status === "done" && (
						<span className="map-details__stars" aria-hidden="true">
							{[1, 2, 3].map((n) => (
								<span
									key={n}
									className={
										n <= stars ? "star" : "star star--off"
									}
								>
									★
								</span>
							))}
						</span>
					)}
					{state}
				</p>
				<p className="map-details__words">
					Besede:{" "}
					<span lang="en">
						{words.join(", ")}
						{lesson.content.wordIds.length > SHOWN_WORDS && " ..."}
					</span>
				</p>
			</div>
			{status !== "locked" && (
				<button
					type="button"
					data-ui-sound
					className="start-button map-details__open"
					onClick={() => onOpen(lesson.id)}
				>
					{action}
				</button>
			)}
		</section>
	);
}

export default LessonDetails;
