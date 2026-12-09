import { useState } from "react";
import { Link, useNavigate } from "react-router";
import GameHeader from "../../components/game/GameHeader";
import { wordsById } from "../../data";
import { lessonsById } from "../../data/lessons";
import {
	createReviewQuestion,
	getDueItems,
	getReviewOutcome,
	type ReviewItem,
	type ReviewQuestion,
} from "../../game/review";
import { useFeedbackAudio } from "../../hooks/useFeedbackAudio";
import { useProgress } from "../../hooks/useProgress";
import { useReviewItems } from "../../hooks/useReviewItems";
import { saveReviewAnswer } from "../../services/review";
import { plural } from "../../utils/plural";
import "../games/FillGame.css";
import "./ReviewPage.css";

const TITLE = "Ponovi";

function createQuestions(items: ReviewItem[]): ReviewQuestion[] {
	return getDueItems(items, new Date()).flatMap((item) => {
		const word = wordsById.get(item.wordId);
		if (!word) return [];
		const lessonWords = lessonsById.get(item.lessonId)?.content.wordIds;
		return [createReviewQuestion(item, word, lessonWords)];
	});
}

function ReviewPage() {
	const { user } = useProgress();
	const { items, error } = useReviewItems(user?.id);

	if (error) {
		return (
			<main className="game-screen review-page">
				<p className="auth-error" role="alert">
					Besed za ponavljanje ni bilo mogoče naložiti.
				</p>
				<Link to="/">Nazaj na učno pot</Link>
			</main>
		);
	}
	if (!user || items === null) {
		return (
			<main className="game-screen review-page">
				<p role="status">Nalaganje…</p>
			</main>
		);
	}
	return <ReviewSession uid={user.id} items={items} />;
}

interface ReviewSessionProps {
	uid: string;
	items: ReviewItem[];
}

function ReviewSession({ uid, items }: ReviewSessionProps) {
	const navigate = useNavigate();
	const { play: playFeedback, stop: stopFeedback } = useFeedbackAudio();
	const [questions] = useState(() => createQuestions(items));
	const [index, setIndex] = useState(0);
	const [picked, setPicked] = useState<string | null>(null);
	const [correctCount, setCorrectCount] = useState(0);
	const [learned, setLearned] = useState<string[]>([]);
	const [saveError, setSaveError] = useState(false);

	if (questions.length === 0) {
		return (
			<main className="game-screen review-page">
				<section className="review-page__done">
					<h1>Za danes je vse ponovljeno</h1>
					<p>
						Besede, pri katerih se zmotiš v igrah, se pojavijo
						tukaj.
					</p>
					<button
						type="button"
						className="game-action"
						data-ui-sound
						onClick={() => navigate("/")}
					>
						Nazaj na učno pot
					</button>
				</section>
			</main>
		);
	}

	if (index === questions.length) {
		return (
			<main className="game-screen review-page">
				<section className="review-page__done" aria-live="polite">
					<h1>Ponavljanje končano!</h1>
					<p>
						Pravilno: {correctCount} / {questions.length}
					</p>
					{learned.length > 0 && (
						<p>
							Naučil si se{" "}
							{plural(learned.length, [
								"besedo",
								"besedi",
								"besede",
								"besed",
							])}
							: <b lang="en">{learned.join(", ")}</b>
						</p>
					)}
					<p className="review-page__hint">
						Pravilne besede pridejo spet na vrsto čez nekaj dni,
						napačne že jutri.
					</p>
					{saveError && (
						<p className="auth-error" role="alert">
							Nekaterih odgovorov ni bilo mogoče shraniti.
						</p>
					)}
					<button
						type="button"
						className="game-action"
						data-ui-sound
						onClick={() => navigate("/")}
					>
						Nazaj na učno pot
					</button>
				</section>
			</main>
		);
	}

	const question = questions[index];
	const isCorrect = picked === question.word.en;

	function handlePick(option: string) {
		if (picked !== null) return;
		const correct = option === question.word.en;
		setPicked(option);
		playFeedback(correct);
		if (correct) setCorrectCount((n) => n + 1);
		const outcome = getReviewOutcome(
			question.item.step,
			correct,
			new Date(),
		);
		if (outcome.learned) {
			setLearned((list) => [...list, question.word.en]);
		}
		saveReviewAnswer(uid, question.item, correct).catch(() =>
			setSaveError(true),
		);
	}

	function handleNext() {
		stopFeedback();
		setPicked(null);
		setIndex((i) => i + 1);
		playFeedback(index + 1 === questions.length ? "complete" : "next");
	}

	return (
		<main className="game-screen review-page">
			<GameHeader title={TITLE} done={index} total={questions.length} />

			<p className="review-page__prompt">
				Kako se po angleško reče <b>{question.word.sl}</b>?
			</p>
			{question.example && (
				<p className="review-page__example" lang="en">
					{question.example}
				</p>
			)}

			<div className="fill__options">
				{question.options.map((option) => {
					let className = "fill__option";
					if (picked !== null && option === question.word.en) {
						className += " fill__option--correct";
					} else if (option === picked) {
						className += " fill__option--wrong";
					}
					return (
						<button
							key={option}
							type="button"
							lang="en"
							className={className}
							disabled={picked !== null}
							onClick={() => handlePick(option)}
						>
							{option}
						</button>
					);
				})}
			</div>

			<div className="game-feedback">
				{picked !== null && (
					<>
						<p
							className={
								isCorrect
									? "game-message game-message--correct"
									: "game-message game-message--wrong"
							}
						>
							{isCorrect
								? "Pravilno!"
								: `Pravilno je: ${question.word.en}. To besedo boš ponovil jutri.`}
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

export default ReviewPage;
