import { useState } from "react";
import { useNavigate } from "react-router";
import GameHeader from "../../components/game/GameHeader";
import GameResult from "../../components/game/GameResult";
import GameResultSave from "../../components/game/GameResultSave";
import MistakeReview from "../../components/game/MistakeReview";
import TobiBubble from "../../components/mascot/TobiBubble";
import { useTobiReaction } from "../../game/useTobiReaction";
import { getGameStars } from "../../game/scoring";
import { useGameSession } from "../../hooks/useGameSession";
import { useMistakes } from "../../hooks/useMistakes";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useRecordedAudio } from "../../hooks/useRecordedAudio";
import type { GrammarPractice } from "../../models/grammar";
import { getGrammarAudioId } from "../../utils/audio";
import "./FillGame.css";

export type FillGameSource =
	{ kind: "lesson"; lessonId: string } | { kind: "matura"; topicId: string };

interface FillGameProps {
	source: FillGameSource;
	questions: GrammarPractice[];
}

interface FillRoundProps extends FillGameProps {
	onReplay: () => void;
}

function FillGame({ source, questions }: FillGameProps) {
	const [round, setRound] = useState(0);

	return (
		<FillRound
			key={round}
			source={source}
			questions={questions}
			onReplay={() => setRound((r) => r + 1)}
		/>
	);
}

function FillRound({ source, questions, onReplay }: FillRoundProps) {
	const navigate = useNavigate();
	const audioSetId =
		source.kind === "lesson" ? source.lessonId : source.topicId;
	const { play, stop, error } = useRecordedAudio();
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();

	const { resolvedCount, totalCount, result, dispatch } = useGameSession({
		gameType: "grammar",
		itemIds: questions.map((q) => q.id),
	});

	const tobi = useTobiReaction();
	const { mistakes, addMistake } = useMistakes();

	const [index, setIndex] = useState(0);
	const [picked, setPicked] = useState<string | null>(null);
	const [wrong, setWrong] = useState<string[]>([]);

	if (result !== null && index === questions.length) {
		if (source.kind === "lesson") {
			return (
				<GameResultSave
					title="Dopolni stavek"
					className="fill"
					lessonId={source.lessonId}
					result={result}
					mistakes={mistakes}
					onReplay={onReplay}
				/>
			);
		}
		return (
			<main className="game-screen fill">
				<GameResult
					title="Vaje za maturo"
					stars={getGameStars(result)}
					firstTryCorrect={result.firstTryCorrect}
					total={result.totalItems}
					onReplay={onReplay}
					onBack={() => navigate(`/matura/${source.topicId}`)}
					backLabel="Nazaj na temo"
				/>
				<MistakeReview mistakes={mistakes} />
			</main>
		);
	}

	const question = questions[index];
	const [before, after] = question.sentence.split("___");

	function handlePick(option: string) {
		if (picked !== null || wrong.includes(option)) return;
		const correct = option === question.correctAnswer;
		dispatch({ type: "answer", itemId: question.id, correct });
		tobi.onAnswer(correct);

		if (correct) {
			setPicked(option);
			playFeedback(true, () =>
				play(getGrammarAudioId(audioSetId, question.id)),
			);
		} else {
			playFeedback(false);
			setWrong((prev) => [...prev, option]);
			addMistake({
				id: question.id,
				prompt: question.sentence,
				given: option,
				correct: question.correctAnswer,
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
		<main className="game-screen fill">
			<GameHeader
				title="Dopolni stavek"
				done={resolvedCount}
				total={totalCount}
			/>

			<div className="game-tobi">
				<TobiBubble mood={tobi.mood} message={tobi.message} />
			</div>

			<p className="fill__sentence">
				{before}
				<span
					className={
						picked !== null
							? "fill__blank fill__blank--done"
							: "fill__blank"
					}
				>
					{picked ?? "?"}
				</span>
				{after}
			</p>

			<div className="fill__options">
				{question.options.map((option) => {
					const isWrong = wrong.includes(option);
					const isCorrect = picked === option;
					let className = "fill__option";
					if (isCorrect) className += " fill__option--correct";
					else if (isWrong) className += " fill__option--wrong";

					return (
						<button
							key={option}
							className={className}
							disabled={picked !== null || isWrong}
							onClick={() => handlePick(option)}
						>
							{option}
							{isWrong && " ✗"}
						</button>
					);
				})}
			</div>

			{error && (
				<div className="game-audio-error" role="alert">
					<p>{error}</p>
					<button
						type="button"
						className="game-retry"
						onClick={() => {
							stopFeedback();
							play(getGrammarAudioId(audioSetId, question.id));
						}}
					>
						Poslušaj znova
					</button>
				</div>
			)}

			<div className="game-feedback">
				{picked !== null && (
					<button className="game-action" onClick={handleNext}>
						Naprej
					</button>
				)}
			</div>
		</main>
	);
}

export default FillGame;
