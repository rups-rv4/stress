import { Link, useNavigate } from "react-router";
import GrammarHintCard from "../../components/grammar/GrammarHintCard";
import { lessonsById } from "../../data";
import type { GrammarTopic } from "../../models/grammar";
import { plural } from "../../utils/plural";
import "../lesson/LessonPage.css";
import "./Matura.css";

interface MaturaTopicPageProps {
	topic: GrammarTopic;
}

function MaturaTopicPage({ topic }: MaturaTopicPageProps) {
	const navigate = useNavigate();
	const lessons = topic.lessonIds
		.map((id) => lessonsById.get(id))
		.filter((lesson) => lesson !== undefined);

	return (
		<main className="lesson">
			<p className="matura__back">
				<Link to="/matura">← Vse teme</Link>
			</p>

			<header className="lesson__head">
				<img src={topic.icon} alt="" width={64} height={64} />
				<div>
					<p className="lesson__eyebrow">Slovnica za maturo</p>
					<h1 className="lesson__title">{topic.titleSl}</h1>
					<p className="lesson__subtitle">{topic.descriptionSl}</p>
				</div>
			</header>

			{topic.hints.map((hint) => (
				<GrammarHintCard key={hint.id} hint={hint} />
			))}

			<div className="lesson__section-title">
				<h2>Vaje</h2>
				<span>
					{plural(topic.practice.length, [
						"poved",
						"povedi",
						"povedi",
						"povedi",
					])}{" "}
					za dopolnjevanje
				</span>
			</div>

			<div className="matura__start">
				<button
					className="matura__start-button"
					data-ui-sound
					onClick={() => navigate(`/matura/${topic.id}/vaje`)}
				>
					Začni vaje
				</button>
				{lessons.length > 0 && (
					<p className="matura__lessons">
						To slovnico spoznaš tudi v lekciji:{" "}
						{lessons.map((lesson, i) => (
							<span key={lesson.id}>
								{i > 0 && ", "}
								<Link to={`/lekcija/${lesson.id}`}>
									{lesson.titleSl}
								</Link>
							</span>
						))}
					</p>
				)}
			</div>
		</main>
	);
}

export default MaturaTopicPage;
