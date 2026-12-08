import { useNavigate } from "react-router";
import { openmoji } from "../../data/images";
import { maturaTopics } from "../../data/matura";
import { plural } from "../../utils/plural";
import "../lesson/LessonPage.css";
import "./Matura.css";

function MaturaPage() {
	const navigate = useNavigate();

	return (
		<main className="lesson">
			<header className="lesson__head">
				<img src={openmoji("1F393")} alt="" width={64} height={64} />
				<div>
					<p className="lesson__eyebrow">Priprava na maturo</p>
					<h1 className="lesson__title">Slovnica za maturo</h1>
					<p className="lesson__subtitle">
						Izberi temo, preberi razlago in reši vaje
					</p>
				</div>
			</header>

			<section className="matura__topics" aria-label="Teme">
				{maturaTopics.map((topic) => (
					<div key={topic.id} className="game-card">
						<span className="game-card__icon matura__icon">
							<img
								src={topic.icon}
								alt=""
								width={40}
								height={40}
							/>
						</span>
						<h2 className="game-card__title">{topic.titleSl}</h2>
						<p className="game-card__description">
							{topic.descriptionSl}
						</p>
						<div className="game-card__meta">
							<span className="matura__count">
								{plural(topic.practice.length, [
									"vaja",
									"vaji",
									"vaje",
									"vaj",
								])}
							</span>
							<button
								className="game-card__play"
								data-ui-sound
								onClick={() => navigate(`/matura/${topic.id}`)}
							>
								Odpri
							</button>
						</div>
					</div>
				))}
			</section>
		</main>
	);
}

export default MaturaPage;
