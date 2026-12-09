import { useEffect } from "react";
import { useNavigate } from "react-router";
import { getGameStars } from "../../game/scoring";
import { useGameResultSave } from "../../hooks/useGameResultSave";
import type { GameResult as GameResultData } from "../../models/game";
import type { GameMistake } from "../../models/mistake";
import { useProgress } from "../../hooks/useProgress";
import DailyGoalReached from "../daily/DailyGoalReached";
import LevelUp from "../xp/LevelUp";
import GameResult from "./GameResult";
import MistakeReview from "./MistakeReview";

interface GameResultSaveProps {
	title: string;
	className: string;
	lessonId: string;
	result: GameResultData;
	mistakes?: GameMistake[]; // Spomin nima napačnih odgovorov
	onReplay: () => void;
}

function GameResultSave({
	title,
	className,
	lessonId,
	result,
	mistakes,
	onReplay,
}: GameResultSaveProps) {
	const navigate = useNavigate();
	const { saveGame } = useProgress();
	const { status, savedResult, save, retry } = useGameResultSave(
		result,
		(attempt, attemptId) => saveGame(lessonId, attempt, attemptId),
	);

	useEffect(() => {
		void save();
	}, [save]);

	return (
		<main className={`game-screen ${className}`}>
			<GameResult
				title={title}
				stars={getGameStars(result)}
				shellsGained={savedResult?.shellsGained}
				xpGained={savedResult?.xpGained}
				firstTryCorrect={result.firstTryCorrect}
				total={result.totalItems}
				turns={
					result.gameType === "memory"
						? result.totalItems + result.memoryMismatches
						: undefined
				}
				onReplay={onReplay}
				onBack={() => navigate(`/lekcija/${lessonId}`)}
			/>
			{mistakes && (
				<MistakeReview mistakes={mistakes} lessonId={lessonId} />
			)}
			{savedResult?.dailyGoalReached && (
				<DailyGoalReached streak={savedResult.streak ?? 1} />
			)}
			{savedResult?.levelUp && savedResult.level && (
				<LevelUp level={savedResult.level} />
			)}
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

export default GameResultSave;
