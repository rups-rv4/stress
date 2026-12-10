import { useState } from "react";
import { Navigate } from "react-router";
import GameHeader from "../../components/game/GameHeader";
import GameResultSave from "../../components/game/GameResultSave";
import TobiBubble from "../../components/mascot/TobiBubble";
import {
	createDefinitionQuestions,
	getDefinitionWords,
} from "../../game/definitions";
import { useTobiReaction } from "../../game/useTobiReaction";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useGameSession } from "../../hooks/useGameSession";
import { useMistakes } from "../../hooks/useMistakes";
import { useWordAudio } from "../../hooks/useWordAudio";
import type { Lesson } from "../../models/lesson";
import "./FillGame.css";
import "./DefinitionGame.css";

const TITLE = "Definicije";

interface DefinitionGameProps {
	lesson: Lesson;
}

interface DefinitionRoundProps {
	lesson: Lesson;
	onReplay: () => void;
}

function DefinitionGame({ lesson }: DefinitionGameProps) {
	const [round, setRound] = useState(0);

	if (getDefinitionWords(lesson).length === 0) {
		return <Navigate to={`/lekcija/${lesson.id}`} replace />;
	}

	return (
		<DefinitionRound
			key={round}
			lesson={lesson}
			onReplay={() => setRound((r) => r + 1)}
		/>
	);
}

// Angleska definicija, uporabnik izbere eno od stirih angleskih besed
function DefinitionRound({ lesson, onReplay }: DefinitionRoundProps) {
	const [questions] = useState(() => createDefinitionQuestions(lesson));
	const { play, stop } = useWordAudio();
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();
	const { resolvedCount, totalCount, result, dispatch } = useGameSession({
		gameType: "definitions",
		itemIds: questions.map((question) => question.word.id),
	});
	const tobi = useTobiReaction();
	const { mistakes, addMistake } = useMistakes();
	const [index, setIndex] = useState(0);
	const [picked, setPicked] = useState<string | null>(null);
	const [wrong, setWrong] = useState<string[]>([]);

	if (result !== null && index === questions.length) {
		return (
			<GameResultSave
				title={TITLE}
				className="definitions"
				lessonId={lesson.id}
				result={result}
				mistakes={mistakes}
				onReplay={onReplay}
			/>
		);
	}

	const question = questions[index];

	function handlePick(id: string) {
		if (picked !== null || wrong.includes(id)) return;
		const option = question.options.find((word) => word.id === id);
		if (!option) return;
		const correct = id === question.word.id;
		dispatch({ type: "answer", itemId: question.word.id, correct });
		tobi.onAnswer(correct);
		stop();

		if (correct) {
			setPicked(id);
			playFeedback(true, () => play(question.word));
		} else {
			playFeedback(false);
			setWrong((list) => [...list, id]);
			addMistake({
				id: question.word.id,
				wordId: question.word.id,
				prompt: question.definition,
				given: option.en,
				correct: question.word.en,
			});
		}
	}

	function handleNext() {
		stopFeedback();
		stop();
		setIndex((i) => i + 1);
		setPicked(null);
		setWrong([]);
		playFeedback(index + 1 === questions.length ? "complete" : "next");
	}

	return (
		<main className="game-screen definitions">
			<GameHeader title={TITLE} done={resolvedCount} total={totalCount} />

			<div className="game-tobi">
				<TobiBubble mood={tobi.mood} message={tobi.message} />
			</div>

			<p className="definitions__task">
				Katera beseda ustreza definiciji?
			</p>
			<blockquote className="definitions__definition" lang="en">
				{question.definition}
			</blockquote>

			<div className="fill__options">
				{question.options.map((option) => {
					const isWrong = wrong.includes(option.id);
					const isCorrect = picked === option.id;
					let className = "fill__option";
					if (isCorrect) className += " fill__option--correct";
					else if (isWrong) className += " fill__option--wrong";

					return (
						<button
							key={option.id}
							type="button"
							lang="en"
							className={className}
							disabled={picked !== null || isWrong}
							onClick={() => handlePick(option.id)}
						>
							{option.en}
							{isWrong && " ✗"}
						</button>
					);
				})}
			</div>

			<div className="game-feedback">
				{picked !== null && (
					<>
						<p className="game-message game-message--correct">
							Pravilno! <span lang="en">{question.word.en}</span>{" "}
							pomeni »{question.word.sl}«.
						</p>
						<button className="game-action" onClick={handleNext}>
							Naprej
						</button>
					</>
				)}
			</div>
		</main>
	);
}

export default DefinitionGame;
