import { useRef, useState, type PointerEvent } from "react";
import { Navigate } from "react-router";
import GameHeader from "../../components/game/GameHeader";
import GameResultSave from "../../components/game/GameResultSave";
import TobiBubble from "../../components/mascot/TobiBubble";
import {
	createSentenceQuestions,
	getSentenceWords,
	isCorrectOrder,
	joinTokens,
	moveToken,
	shuffleTokens,
	type SentenceQuestion,
	type SentenceToken,
} from "../../game/sentences";
import { useTobiReaction } from "../../game/useTobiReaction";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useGameSession } from "../../hooks/useGameSession";
import { useMistakes } from "../../hooks/useMistakes";
import type { Lesson } from "../../models/lesson";
import "./SentenceGame.css";

const TITLE = "Sestavi poved";
const DRAG_THRESHOLD = 6;

type Zone = "pool" | "answer";

interface SentenceGameProps {
	lesson: Lesson;
}

interface SentenceRoundProps {
	lesson: Lesson;
	onReplay: () => void;
}

interface DragState {
	token: SentenceToken;
	pointerId: number;
	startX: number;
	startY: number;
	moved: boolean;
}

function SentenceGame({ lesson }: SentenceGameProps) {
	const [round, setRound] = useState(0);

	if (getSentenceWords(lesson).length === 0) {
		return <Navigate to={`/lekcija/${lesson.id}`} replace />;
	}

	return (
		<SentenceRound
			key={round}
			lesson={lesson}
			onReplay={() => setRound((r) => r + 1)}
		/>
	);
}

function SentenceRound({ lesson, onReplay }: SentenceRoundProps) {
	const [questions] = useState(() => createSentenceQuestions(lesson));
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();
	const { resolvedCount, totalCount, result, dispatch } = useGameSession({
		gameType: "sentences",
		itemIds: questions.map((question) => question.word.id),
	});
	const tobi = useTobiReaction();
	const { mistakes, addMistake } = useMistakes();
	const [index, setIndex] = useState(0);

	if (result !== null && index === questions.length) {
		return (
			<GameResultSave
				title={TITLE}
				className="sentences"
				lessonId={lesson.id}
				result={result}
				mistakes={mistakes}
				onReplay={onReplay}
			/>
		);
	}

	function handleNext() {
		stopFeedback();
		setIndex((i) => i + 1);
		playFeedback(index + 1 === questions.length ? "complete" : "next");
	}

	return (
		<main className="game-screen sentences">
			<GameHeader title={TITLE} done={resolvedCount} total={totalCount} />

			<div className="game-tobi">
				<TobiBubble mood={tobi.mood} message={tobi.message} />
			</div>

			<SentenceBoard
				key={index}
				question={questions[index]}
				onCheck={(correct, given) => {
					const question = questions[index];
					dispatch({
						type: "answer",
						itemId: question.word.id,
						correct,
					});
					if (!correct) {
						addMistake({
							id: question.word.id,
							wordId: question.word.id,
							prompt: `Poved z besedo ${question.word.en}`,
							given,
							correct: question.sentence,
						});
					}
					tobi.onAnswer(correct);
					playFeedback(correct);
				}}
				onNext={handleNext}
			/>
		</main>
	);
}

interface SentenceBoardProps {
	question: SentenceQuestion;
	onCheck: (correct: boolean, given: string) => void;
	onNext: () => void;
}

function SentenceBoard({ question, onCheck, onNext }: SentenceBoardProps) {
	const [pool, setPool] = useState(() => shuffleTokens(question));
	const [answer, setAnswer] = useState<SentenceToken[]>([]);
	const [status, setStatus] = useState<"building" | "wrong" | "correct">(
		"building",
	);
	const [ghost, setGhost] = useState<{
		token: SentenceToken;
		x: number;
		y: number;
	} | null>(null);
	const [wrongAnswer, setWrongAnswer] = useState<string | null>(null);
	const drag = useRef<DragState | null>(null);
	// Brskalnik lahko po vlečenju sproži še klik na isti besedi
	const lastDrag = useRef<{ id: string; time: number } | null>(null);
	const solved = status === "correct";

	function zoneOf(token: SentenceToken): Zone {
		return answer.some((t) => t.id === token.id) ? "answer" : "pool";
	}

	// Premik besede v drugo polje ali na novo mesto v istem polju
	function place(token: SentenceToken, zone: Zone, beforeId: string | null) {
		if (solved) return;
		const from = zoneOf(token);
		if (zone === "answer") {
			setAnswer((list) => moveToken(list, token, beforeId));
			if (from === "pool") {
				setPool((list) => list.filter((t) => t.id !== token.id));
			}
		} else {
			setPool((list) => moveToken(list, token, beforeId));
			if (from === "answer") {
				setAnswer((list) => list.filter((t) => t.id !== token.id));
			}
		}
	}

	// Klik: beseda skoči na konec povedi ali nazaj med ponujene besede
	function handleClick(token: SentenceToken, timeStamp: number) {
		const dragged = lastDrag.current;
		lastDrag.current = null;
		if (dragged?.id === token.id && timeStamp - dragged.time < 500) {
			return;
		}
		place(token, zoneOf(token) === "pool" ? "answer" : "pool", null);
	}

	function handlePointerDown(
		event: PointerEvent<HTMLButtonElement>,
		token: SentenceToken,
	) {
		if (solved || event.button !== 0) return;
		event.currentTarget.setPointerCapture(event.pointerId);
		drag.current = {
			token,
			pointerId: event.pointerId,
			startX: event.clientX,
			startY: event.clientY,
			moved: false,
		};
	}

	function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
		const current = drag.current;
		if (!current || current.pointerId !== event.pointerId) return;
		const distance = Math.hypot(
			event.clientX - current.startX,
			event.clientY - current.startY,
		);
		if (!current.moved && distance < DRAG_THRESHOLD) return;
		current.moved = true;
		setGhost({ token: current.token, x: event.clientX, y: event.clientY });
	}

	function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
		const current = drag.current;
		drag.current = null;
		setGhost(null);
		if (!current || !current.moved) return;
		lastDrag.current = { id: current.token.id, time: event.timeStamp };

		const target = document.elementFromPoint(event.clientX, event.clientY);
		const zoneElement = target?.closest<HTMLElement>("[data-zone]");
		if (!zoneElement) return;
		const zone = zoneElement.dataset.zone as Zone;
		const list = zone === "answer" ? answer : pool;
		const tokenElement = target?.closest<HTMLElement>("[data-token-id]");
		let beforeId: string | null = null;
		if (tokenElement && zoneElement.contains(tokenElement)) {
			const id = tokenElement.dataset.tokenId ?? "";
			const rect = tokenElement.getBoundingClientRect();
			const position = list.findIndex((t) => t.id === id);
			if (event.clientX > rect.left + rect.width / 2) {
				beforeId = list[position + 1]?.id ?? null;
			} else {
				beforeId = id;
			}
			if (beforeId === current.token.id) return;
		}
		place(current.token, zone, beforeId);
	}

	function handlePointerCancel() {
		drag.current = null;
		setGhost(null);
	}

	function handleCheck() {
		const correct = isCorrectOrder(question, answer);
		setStatus(correct ? "correct" : "wrong");
		if (!correct) setWrongAnswer(joinTokens(answer));
		onCheck(correct, joinTokens(answer) + question.ending);
	}

	function handleClear() {
		setPool((list) => [...list, ...answer]);
		setAnswer([]);
	}

	function renderToken(token: SentenceToken) {
		let className = "sentences__token";
		if (ghost?.token.id === token.id)
			className += " sentences__token--dragging";
		if (solved) className += " sentences__token--correct";
		return (
			<button
				key={token.id}
				type="button"
				className={className}
				data-token-id={token.id}
				disabled={solved}
				onClick={(event) => handleClick(token, event.timeStamp)}
				onPointerDown={(event) => handlePointerDown(event, token)}
				onPointerMove={handlePointerMove}
				onPointerUp={handlePointerUp}
				onPointerCancel={handlePointerCancel}
			>
				{token.text}
			</button>
		);
	}

	return (
		<>
			<p className="sentences__task">
				Sestavi poved z besedo <b lang="en">{question.word.en}</b> (
				{question.word.sl})
			</p>

			<div
				className={`sentences__answer sentences__answer--${status}`}
				data-zone="answer"
				aria-label="Tvoja poved"
			>
				{answer.length === 0 ? (
					<span className="sentences__placeholder">
						Klikni ali povleci besede sem
					</span>
				) : (
					answer.map(renderToken)
				)}
				{question.ending && answer.length > 0 && (
					<span className="sentences__ending">{question.ending}</span>
				)}
			</div>

			<div
				className="sentences__pool"
				data-zone="pool"
				aria-label="Ponujene besede"
			>
				{pool.map(renderToken)}
			</div>

			{status === "wrong" && (
				<div className="sentences__solution" role="alert">
					<p>Ni čisto prav. Pravilna poved je:</p>
					<p className="sentences__solution-text" lang="en">
						{question.sentence}
					</p>
					<p>Premakni besede in poskusi znova.</p>
				</div>
			)}

			<div className="game-feedback sentences__actions">
				{solved ? (
					<button className="game-action" onClick={onNext}>
						Naprej
					</button>
				) : (
					<>
						<button
							type="button"
							className="game-retry"
							disabled={answer.length === 0}
							onClick={handleClear}
						>
							Počisti
						</button>
						<button
							type="button"
							className="game-action"
							// Enake napačne povedi ne preverjamo dvakrat
							disabled={
								pool.length > 0 ||
								joinTokens(answer) === wrongAnswer
							}
							onClick={handleCheck}
						>
							Preveri
						</button>
					</>
				)}
			</div>

			{ghost && (
				<span
					className="sentences__ghost"
					style={{ left: ghost.x, top: ghost.y }}
					aria-hidden="true"
				>
					{ghost.token.text}
				</span>
			)}
		</>
	);
}

export default SentenceGame;
