import { useEffect, useRef, useState } from "react";
import { Navigate, useNavigate } from "react-router";
import "../../components/game/Game.css";
import DailyGoalReached from "../../components/daily/DailyGoalReached";
import MistakeReview from "../../components/game/MistakeReview";
import TobiBubble from "../../components/mascot/TobiBubble";
import LevelUp from "../../components/xp/LevelUp";
import { openmoji } from "../../data/images";
import {
	TIMED_QUIZ_SECONDS,
	WRONG_PENALTY_SECONDS,
	createQuestionStream,
	getOptionLabel,
	getTimedQuizWords,
	isTimedRecord,
	type TimedQuestion,
} from "../../game/timedQuiz";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useGameResultSave } from "../../hooks/useGameResultSave";
import { useMistakes } from "../../hooks/useMistakes";
import { useProgress } from "../../hooks/useProgress";
import type { Lesson } from "../../models/lesson";
import type { GameMistake } from "../../models/mistake";
import type { Word } from "../../models/word";
import "./TimedQuiz.css";

interface TimedQuizProps {
	lesson: Lesson;
	record?: number;
}

const HINTS = {
	"en-sl": "Kaj pomeni?",
	"sl-en": "Kako se reče po angleško?",
	picture: "Kaj je na sliki?",
};

// Odziv po pravilnem odgovoru je kratek, po napačnem pa pokaže pravilnega
const CORRECT_PAUSE = 350;
const WRONG_PAUSE = 900;
const LOW_TIME = 10;

function TimedQuiz({ lesson, record }: TimedQuizProps) {
	const navigate = useNavigate();
	const [round, setRound] = useState(0);

	if (getTimedQuizWords(lesson).length < 2) {
		return <Navigate to={`/lekcija/${lesson.id}`} replace />;
	}

	if (round === 0) {
		return (
			<main className="game-screen timed">
				<section className="timed-intro">
					<span className="timed-intro__icon">
						<img src={openmoji("23F0")} alt="" />
					</span>
					<p className="timed-intro__label">Bonus izziv</p>
					<h1 className="timed-intro__title">Izziv na čas</h1>
					<p className="timed-intro__lesson">
						<span lang="en">{lesson.title}</span> ({lesson.titleSl})
					</p>
					<ul className="timed-intro__rules">
						<li>
							V {TIMED_QUIZ_SECONDS} sekundah reši čim več
							vprašanj.
						</li>
						<li>
							Napačen odgovor ti vzame {WRONG_PENALTY_SECONDS}{" "}
							sekund.
						</li>
						<li>Vprašanja so iz besed te lekcije.</li>
					</ul>
					<p className="timed-intro__record">
						<img src={openmoji("1F3C6")} alt="" />
						{record !== undefined ? (
							<>
								Tvoj rekord: <strong>{record}</strong>
							</>
						) : (
							"Rekorda še nimaš."
						)}
					</p>
					<div className="timed-intro__actions">
						<button
							type="button"
							className="game-action"
							data-ui-sound
							onClick={() => setRound(1)}
						>
							Začni
						</button>
						<button
							type="button"
							className="game-result__back"
							data-ui-sound
							onClick={() => navigate(`/lekcija/${lesson.id}`)}
						>
							Nazaj na lekcijo
						</button>
					</div>
				</section>
			</main>
		);
	}

	return (
		<TimedRound
			key={round}
			lesson={lesson}
			record={record}
			onReplay={() => setRound((r) => r + 1)}
		/>
	);
}

interface TimedRoundProps {
	lesson: Lesson;
	record?: number;
	onReplay: () => void;
}

function TimedRound({ lesson, record, onReplay }: TimedRoundProps) {
	const [nextQuestion] = useState(() =>
		createQuestionStream(getTimedQuizWords(lesson)),
	);
	const [question, setQuestion] = useState<TimedQuestion>(nextQuestion);
	// Rekord ob začetku, da primerjava po shranjevanju ostane pravilna
	const [startRecord] = useState(record);
	const [deadline, setDeadline] = useState(
		() => Date.now() + TIMED_QUIZ_SECONDS * 1000,
	);
	const [now, setNow] = useState(() => Date.now());
	const [score, setScore] = useState(0);
	const [picked, setPicked] = useState<Word | null>(null);
	const { mistakes, addMistake } = useMistakes();
	const { play: playFeedback } = useFeedbackAudio();
	const pause = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);

	const remaining = Math.max(0, deadline - now);
	const finished = remaining === 0;
	const seconds = Math.ceil(remaining / 1000);

	useEffect(() => {
		if (finished) return;
		const timer = setInterval(() => setNow(Date.now()), 100);
		return () => clearInterval(timer);
	}, [finished]);

	useEffect(() => {
		if (finished) playFeedback("complete");
	}, [finished, playFeedback]);

	useEffect(() => () => clearTimeout(pause.current), []);

	if (finished) {
		return (
			<TimedResult
				lessonId={lesson.id}
				score={score}
				record={startRecord}
				mistakes={mistakes}
				onReplay={onReplay}
			/>
		);
	}

	const correctLabel = getOptionLabel(question.word, question.kind);

	function handlePick(option: Word) {
		if (picked || finished) return;
		const correct = option.id === question.word.id;
		playFeedback(correct);
		setPicked(option);
		if (correct) {
			setScore((value) => value + 1);
		} else {
			setDeadline((value) => value - WRONG_PENALTY_SECONDS * 1000);
			addMistake({
				id: question.word.id,
				wordId: question.word.id,
				prompt:
					question.kind === "picture"
						? `Slika: ${question.word.sl}`
						: question.kind === "en-sl"
							? question.word.en
							: question.word.sl,
				given: getOptionLabel(option, question.kind),
				correct: correctLabel,
			});
		}
		pause.current = setTimeout(
			() => {
				setPicked(null);
				setQuestion(nextQuestion());
			},
			correct ? CORRECT_PAUSE : WRONG_PAUSE,
		);
	}

	const wrong = picked !== null && picked.id !== question.word.id;

	return (
		<main className="game-screen timed">
			<header className="timed__bar">
				<p
					className={
						seconds <= LOW_TIME
							? "timed__clock timed__clock--low"
							: "timed__clock"
					}
				>
					<img src={openmoji("23F0")} alt="" />
					<span className="visually-hidden">Preostali čas: </span>
					<strong>{seconds}</strong> s
					{wrong && (
						<span className="timed__penalty" aria-hidden="true">
							-{WRONG_PENALTY_SECONDS} s
						</span>
					)}
				</p>
				<p className="timed__score">
					Pravilni: <strong>{score}</strong>
					{startRecord !== undefined && (
						<span className="timed__record">
							Rekord: {startRecord}
						</span>
					)}
				</p>
				<div className="timed__time" aria-hidden="true">
					<div
						className="timed__time-fill"
						style={{
							width: `${(remaining / (TIMED_QUIZ_SECONDS * 1000)) * 100}%`,
						}}
					/>
				</div>
			</header>

			<section className="timed__question" aria-live="polite">
				<p className="timed__hint">{HINTS[question.kind]}</p>
				{question.kind === "picture" ? (
					<img
						className="timed__picture"
						src={question.word.imageSrc}
						alt="Slika besede"
					/>
				) : (
					<p
						className="timed__prompt"
						lang={question.kind === "en-sl" ? "en" : "sl"}
					>
						{question.kind === "en-sl"
							? question.word.en
							: question.word.sl}
					</p>
				)}
			</section>

			<div className="timed__options" role="group" aria-label="Odgovori">
				{question.options.map((option) => {
					let className = "timed__option";
					if (picked && option.id === question.word.id) {
						className += " timed__option--correct";
					} else if (picked?.id === option.id) {
						className += " timed__option--wrong";
					}
					return (
						<button
							key={option.id}
							type="button"
							className={className}
							lang={question.kind === "en-sl" ? "sl" : "en"}
							disabled={picked !== null}
							onClick={() => handlePick(option)}
						>
							{getOptionLabel(option, question.kind)}
						</button>
					);
				})}
			</div>
		</main>
	);
}

interface TimedResultProps {
	lessonId: string;
	score: number;
	record?: number;
	mistakes: GameMistake[];
	onReplay: () => void;
}

function getComparison(score: number, record?: number): string {
	if (record === undefined) {
		return score > 0
			? "To je tvoj prvi rekord."
			: "Poskusi znova in postavi svoj prvi rekord.";
	}
	if (score > record) return `Prejšnji rekord je bil ${record}.`;
	if (score === record) return "Rekord je izenačen.";
	return `Do rekorda (${record}) ti manjka še ${record - score}.`;
}

function TimedResult({
	lessonId,
	score,
	record,
	mistakes,
	onReplay,
}: TimedResultProps) {
	const navigate = useNavigate();
	const { saveChallenge } = useProgress();
	const { status, savedResult, save, retry } = useGameResultSave(
		score,
		(attempt, attemptId) => saveChallenge(lessonId, attempt, attemptId),
	);
	const newRecord = isTimedRecord(score, record);

	useEffect(() => {
		void save();
	}, [save]);

	return (
		<main className="game-screen timed">
			<section className="game-result" aria-live="polite">
				<p className="game-result__eyebrow">Izziv na čas</p>
				<h1 className="game-result__title">
					{newRecord ? "Nov rekord!" : "Čas je potekel!"}
				</h1>
				<p className="timed-result__score">
					Pravilni odgovori
					<strong>{score}</strong>
				</p>
				<div className="game-result__tobi">
					<TobiBubble
						mood={newRecord ? "cheer" : "happy"}
						message={getComparison(score, record)}
					/>
				</div>
				{savedResult && (
					<div className="game-result__rewards">
						<p className="game-result__shells game-result__xp">
							+{savedResult.xpGained} XP
						</p>
					</div>
				)}
				<div className="game-result__actions">
					<button
						type="button"
						className="game-result__replay"
						data-ui-sound
						onClick={onReplay}
					>
						Poskusi znova
					</button>
					<button
						type="button"
						className="game-result__back"
						data-ui-sound
						onClick={() => navigate(`/lekcija/${lessonId}`)}
					>
						Nazaj na lekcijo
					</button>
				</div>
			</section>
			{mistakes.length > 0 && (
				<MistakeReview mistakes={mistakes} lessonId={lessonId} />
			)}
			{savedResult?.dailyGoalReached && (
				<DailyGoalReached streak={savedResult.streak} />
			)}
			{savedResult?.levelUp && <LevelUp level={savedResult.level} />}
			{status === "saving" && (
				<p className="game-save-status" role="status">
					Shranjevanje rezultata…
				</p>
			)}
			{status === "error" && (
				<div className="game-save-error">
					<p className="auth-error" role="alert">
						Rezultata ni bilo mogoče shraniti.
					</p>
					<button
						type="button"
						data-ui-sound
						className="game-retry"
						onClick={() => void retry()}
					>
						Poskusi znova
					</button>
				</div>
			)}
		</main>
	);
}

export default TimedQuiz;
