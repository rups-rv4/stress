import { useEffect, useRef, useState } from "react";
import { words } from "../../data";
import { getLearningLevel } from "../../data/learning";
import {
	createPlacementTest,
	suggestLevel,
	type PlacementTier,
} from "../../game/placement";
import type { LearningLevel } from "../../models/user";
import "./PlacementTest.css";

interface PlacementTestProps {
	onFinish: (level: LearningLevel) => void;
	onCancel: () => void;
}

const TIER_LABELS: Record<PlacementTier, string> = {
	basic: "Osnove",
	B1: "B1",
	B2: "B2",
};

function PlacementTest({ onFinish, onCancel }: PlacementTestProps) {
	const [questions] = useState(() => createPlacementTest(words));
	const [answers, setAnswers] = useState<(string | null)[]>([]);
	const titleRef = useRef<HTMLHeadingElement>(null);
	const index = answers.length;
	const finished = index >= questions.length;

	useEffect(() => {
		titleRef.current?.focus();
	}, [index]);

	if (finished) {
		const result = suggestLevel(questions, answers);
		const suggested = getLearningLevel(result.suggested);
		const other: LearningLevel = result.suggested === "B1" ? "B2" : "B1";

		return (
			<div className="placement">
				<h2 ref={titleRef} tabIndex={-1} className="placement__title">
					Predlagamo raven {result.suggested}
				</h2>
				<p className="placement__text">
					{suggested?.title}: {suggested?.description}
				</p>

				<dl className="placement__scores">
					{(["basic", "B1", "B2"] as const).map((tier) => (
						<div key={tier} className="placement__score">
							<dt>{TIER_LABELS[tier]}</dt>
							<dd>
								{result.correct[tier]} / {result.total[tier]}
							</dd>
						</div>
					))}
				</dl>

				<div className="placement__actions">
					<button
						data-ui-sound
						type="button"
						className="auth-button"
						onClick={() => onFinish(result.suggested)}
					>
						Sprejmi raven {result.suggested}
					</button>
					<button
						data-ui-sound
						type="button"
						className="auth-button auth-button--secondary"
						onClick={() => onFinish(other)}
					>
						Raje izberi {other}
					</button>
				</div>
			</div>
		);
	}

	const question = questions[index];
	const answer = (value: string | null) => setAnswers([...answers, value]);

	return (
		<div className="placement">
			<div className="placement__top">
				<p className="placement__step">
					Vprašanje {index + 1} od {questions.length}
				</p>
				<button
					data-ui-sound
					type="button"
					className="auth-link"
					onClick={onCancel}
				>
					Prekini test
				</button>
			</div>
			<div className="placement__bar" aria-hidden="true">
				<div
					className="placement__bar-fill"
					style={{ width: `${(index / questions.length) * 100}%` }}
				/>
			</div>

			<h2 ref={titleRef} tabIndex={-1} className="placement__title">
				{question.prompt}
			</h2>
			{question.sentence && (
				<p className="placement__sentence" lang="en">
					{question.sentence}
				</p>
			)}

			<div className="placement__options">
				{question.options.map((option) => (
					<button
						data-ui-sound
						key={option}
						type="button"
						className="placement__option"
						lang={question.sentence ? "en" : "sl"}
						onClick={() => answer(option)}
					>
						{option}
					</button>
				))}
			</div>
			<button
				data-ui-sound
				type="button"
				className="auth-link placement__skip"
				onClick={() => answer(null)}
			>
				Ne vem
			</button>
		</div>
	);
}

export default PlacementTest;
