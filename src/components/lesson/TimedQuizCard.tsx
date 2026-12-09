import { useNavigate } from "react-router";
import { openmoji } from "../../data/images";
import { TIMED_QUIZ_SECONDS } from "../../game/timedQuiz";
import "./TimedQuizCard.css";

interface TimedQuizCardProps {
	lessonId: string;
	unlocked: boolean;
	record?: number;
}

// Bonus izziv na strani lekcije, odklene se po končani lekciji
function TimedQuizCard({ lessonId, unlocked, record }: TimedQuizCardProps) {
	const navigate = useNavigate();

	return (
		<section
			className={
				unlocked
					? "challenge-card"
					: "challenge-card challenge-card--locked"
			}
			aria-labelledby="challenge-card-title"
		>
			<span className="challenge-card__icon">
				<img src={openmoji("23F0")} alt="" />
			</span>
			<div className="challenge-card__text">
				<p className="challenge-card__label">Bonus izziv</p>
				<h2 id="challenge-card-title" className="challenge-card__title">
					Izziv na čas
				</h2>
				<p className="challenge-card__description">
					{unlocked
						? `V ${TIMED_QUIZ_SECONDS} sekundah reši čim več vprašanj iz besed lekcije in podri svoj rekord.`
						: "Odkleneš ga, ko končaš vse obvezne vaje v tej lekciji."}
				</p>
			</div>
			<div className="challenge-card__side">
				{unlocked ? (
					<>
						<p className="challenge-card__record">
							<img src={openmoji("1F3C6")} alt="" />
							{record !== undefined
								? `Rekord: ${record}`
								: "Še brez rekorda"}
						</p>
						<button
							type="button"
							className="challenge-card__play"
							data-ui-sound
							onClick={() =>
								navigate(`/lekcija/${lessonId}/igra/izziv`)
							}
						>
							Začni izziv
						</button>
					</>
				) : (
					<span className="challenge-card__lock">
						<img src={openmoji("1F512")} alt="" />
						<span>Zaklenjeno</span>
					</span>
				)}
			</div>
		</section>
	);
}

export default TimedQuizCard;
