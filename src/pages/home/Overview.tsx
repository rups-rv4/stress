import { useState } from "react";
import { useNavigate } from "react-router";
import TobiBubble from "../../components/mascot/TobiBubble";
import WeeklyWordCard from "../../components/weekly-word/WeeklyWordCard";
import { getAvatar } from "../../data/avatars";
import { lessons, wordsById } from "../../data";
import { pickRoadmapMessage } from "../../data/tobi-messages";
import { getAverageAccuracy, getLevelSummaries } from "../../game/overview";
import { useProgress } from "../../hooks/useProgress";
import CourseMap from "./CourseMap";
import StatCards from "./StatCards";
import WeakWords from "./WeakWords";
import WeekChart from "./WeekChart";
import "./Overview.css";

function Overview() {
	const { user } = useProgress();
	const navigate = useNavigate();
	// Naključno izbiro naredimo samo enkrat, ob prikazu strani
	const [messageChoice] = useState(() => Math.random());
	const [wordChoice] = useState(() => Math.random());

	if (!user) return <p role="status">Nalaganje…</p>;

	const levels = getLevelSummaries(lessons, user.lessonProgress);
	const entries = levels.flatMap((level) => level.lessons);
	const current = entries.find((entry) => entry.status === "current")?.lesson;
	const allDone = entries.every((entry) => entry.status === "done");
	const wordIds = current?.content.wordIds ?? [];
	const tobi = pickRoadmapMessage(messageChoice, allDone, {
		name: user.displayName,
		lesson: current,
		word: wordsById.get(wordIds[Math.floor(wordChoice * wordIds.length)]),
	});
	const openLesson = (id: string) => navigate(`/lekcija/${id}`);

	return (
		<main className="overview">
			<section className="card overview__hero">
				<div className="overview__hero-top">
					<div>
						<p className="card__label">Tvoja pot</p>
						<h1 className="overview__title">
							Živijo, {user.displayName}!
						</h1>
						<p className="overview__next">
							{current ? (
								<>
									Naslednja lekcija:{" "}
									<strong lang="en">{current.title}</strong> (
									{current.titleSl})
								</>
							) : (
								"Vse lekcije so končane."
							)}
						</p>
					</div>
					<div className="overview__tobi">
						<TobiBubble
							mood={tobi.mood}
							message={tobi.message}
							size={80}
						/>
					</div>
				</div>
				<CourseMap
					levels={levels}
					progress={user.lessonProgress}
					avatar={getAvatar(user.avatar).image}
					onOpen={openLesson}
				/>
			</section>

			<StatCards
				user={user}
				levels={levels}
				accuracy={getAverageAccuracy(user.lessonProgress)}
			/>

			<div className="overview__columns">
				<div className="overview__main">
					<WeekChart user={user} />
				</div>
				<aside className="overview__side">
					<WeakWords uid={user.id} />
					<WeeklyWordCard />
				</aside>
			</div>
		</main>
	);
}

export default Overview;
