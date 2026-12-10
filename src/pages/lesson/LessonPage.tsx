import type { CSSProperties } from "react";
import { Link, useNavigate } from "react-router";
import GrammarHintCard from "../../components/grammar/GrammarHintCard";
import TimedQuizCard from "../../components/lesson/TimedQuizCard";
import { wordsById } from "../../data";
import { openmoji } from "../../data/images";
import { getMaturaTopicsForLesson } from "../../data/matura";
import { getTimedChallengeStars } from "../../game/progression";
import { getGameStars } from "../../game/scoring";
import { getLessonGames } from "../../game/achievements";
import { useWordAudio } from "../../hooks/useWordAudio";
import type { GameType } from "../../models/game";
import type { Lesson } from "../../models/lesson";
import { isLessonCompleted, type LessonProgress } from "../../models/user";
import type { Word } from "../../models/word";
import "./LessonPage.css";

interface LessonPageProps {
	lesson: Lesson;
	number: number; // zaporedna številka lekcije na poti
	progress?: LessonProgress;
	record?: number; // rekord izziva na čas
}

// Štiri igre, ki so enake za vse lekcije
const GAMES: {
	id: GameType;
	title: string;
	description: string;
	icon: string;
	color: string;
}[] = [
	{
		id: "matching",
		title: "Poveži besede",
		description: "Slovenska beseda ↔ angleška beseda",
		icon: openmoji("1F517"),
		color: "var(--sea-soft)",
	},
	{
		id: "grammar",
		title: "Dopolni stavek",
		description: "Izberi pravo besedo v stavku",
		icon: openmoji("270F"),
		color: "var(--leaf-soft)",
	},
	{
		id: "listening",
		title: "Poslušaj",
		description: "Poslušaj besedo in izberi pravo sliko",
		icon: openmoji("1F442"),
		color: "var(--sea-soft)",
	},
	{
		id: "memory",
		title: "Spomin",
		description: "Poišči par: slika + angleška beseda",
		icon: openmoji("1F0CF"),
		color: "var(--sun-soft)",
	},
	{
		id: "sentences",
		title: "Sestavi poved",
		description: "Razvrsti besede v pravilno poved",
		icon: openmoji("1F9E9"),
		color: "var(--leaf-soft)",
	},
	{
		id: "definitions",
		title: "Definicije",
		description: "Preberi angleško razlago in izberi besedo",
		icon: openmoji("1F4D6"),
		color: "var(--sea-soft)",
	},
];

// Največ kartic besed v eni vrsti
const MAX_COLUMNS = 5;

// Prva stran lekcije: besede, pravila in izbira igre
function LessonPage({ lesson, number, progress, record }: LessonPageProps) {
	const navigate = useNavigate();

	// Besede poiščemo po id-ju, neznane id-je izpustimo
	const words = lesson.content.wordIds
		.map((id) => wordsById.get(id))
		.filter((word): word is Word => word !== undefined);

	const { play, playingWordId, error } = useWordAudio();
	const maturaTopics = getMaturaTopicsForLesson(lesson.id);
	// Sestavi poved in Definicije sta na voljo samo, če imajo besede podatke zanju
	const available = getLessonGames(lesson);
	const games = GAMES.filter((game) => available.includes(game.id));

	// Čim manj vrst, kartice pa enakomerno razdelimo (8 → 4 + 4, 10 → 5 + 5)
	const rows = Math.ceil(words.length / MAX_COLUMNS);
	const columns = Math.max(1, Math.ceil(words.length / rows));

	return (
		<main className="lesson">
			<header className="lesson__head">
				<img src={lesson.icon} alt="" width={64} height={64} />
				<div>
					<p className="lesson__eyebrow">
						Nivo {lesson.level} · Lekcija {number}
					</p>
					<h1 className="lesson__title">Lekcija: {lesson.title}</h1>
					<p className="lesson__subtitle">
						{lesson.titleSl} · preglej besede, nato reši vaje
					</p>
				</div>
			</header>

			<section
				className="lesson__words"
				aria-label="Besede"
				style={{ "--columns": columns } as CSSProperties}
			>
				{words.map((word) => (
					<div key={word.id} className="word-card">
						{word.imageSrc && (
							<img
								src={word.imageSrc}
								alt=""
								width={64}
								height={64}
							/>
						)}
						<span className="word-card__en">{word.en}</span>
						<span className="word-card__sl">{word.sl}</span>
						<button
							className={
								playingWordId === word.id
									? "word-card__say word-card__say--playing"
									: "word-card__say"
							}
							onClick={() => play(word)}
							aria-label={`Poslušaj: ${word.en}`}
						>
							<img
								src={openmoji("1F50A")}
								alt=""
								width={28}
								height={28}
							/>
						</button>
					</div>
				))}
			</section>

			{error && (
				<p className="lesson__audio-error" role="alert">
					{error}
				</p>
			)}

			{/* Nekatere lekcije nimajo pravil */}
			{lesson.content.grammarHints.map((hint) => (
				<GrammarHintCard
					key={hint.id}
					hint={hint}
					label="Pravilo lekcije"
				/>
			))}

			{maturaTopics.length > 0 && (
				<p className="lesson__matura">
					Več vaj za maturo:{" "}
					{maturaTopics.map((topic, i) => (
						<span key={topic.id}>
							{i > 0 && ", "}
							<Link to={`/matura/${topic.id}`}>
								{topic.titleSl}
							</Link>
						</span>
					))}
				</p>
			)}

			<div className="lesson__section-title">
				<h2>Vaje</h2>
				<span>Pri vajah z ocenjevanjem dobiš do 3 zvezdice</span>
			</div>

			<section className="lesson__games">
				{games.map((game) => {
					const result = progress?.games?.[game.id];
					const stars =
						game.id === "memory"
							? null
							: result
								? getGameStars(result)
								: 0;
					return (
						<div key={game.id} className="game-card">
							<span
								className="game-card__icon"
								style={{ background: game.color }}
							>
								<img
									src={game.icon}
									alt=""
									width={40}
									height={40}
								/>
							</span>
							<h3 className="game-card__title">{game.title}</h3>
							<p className="game-card__description">
								{game.description}
							</p>
							<div className="game-card__meta">
								<span
									className="game-card__stars"
									aria-label={
										stars === null
											? undefined
											: `${stars} od 3 zvezdic`
									}
								>
									{stars !== null &&
										[1, 2, 3].map((n) => (
											<span
												key={n}
												aria-hidden="true"
												className={
													n <= stars
														? "game-card__star--earned"
														: undefined
												}
											>
												★
											</span>
										))}
								</span>
								<button
									className="game-card__play"
									data-ui-sound
									onClick={() =>
										navigate(
											`/lekcija/${lesson.id}/igra/${game.id}`,
										)
									}
								>
									Igraj
								</button>
							</div>
						</div>
					);
				})}
			</section>

			<TimedQuizCard
				lessonId={lesson.id}
				unlocked={isLessonCompleted(progress)}
				record={record}
				stars={getTimedChallengeStars(record)}
			/>
		</main>
	);
}

export default LessonPage;
