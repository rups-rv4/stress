import { useEffect, useRef, useState } from "react";
import {
	GoalChoice,
	LevelChoice,
} from "../../components/learning/LearningChoices";
import Tobi from "../../components/mascot/Tobi";
import PlacementTest from "../../components/placement/PlacementTest";
import { useProgress } from "../../hooks/useProgress";
import type { LearningLevel, User } from "../../models/user";
import {
	saveLearningPreferences,
	setOnboardingStatus,
} from "../../services/learning";
import "./Onboarding.css";

const STEP_COUNT = 3;

function Onboarding({ user }: { user: User }) {
	const { refresh } = useProgress();
	const [step, setStep] = useState(0);
	const [level, setLevel] = useState<LearningLevel | null>(
		user.learningLevel,
	);
	const [goal, setGoal] = useState<number | null>(user.dailyGoal);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");
	const [testing, setTesting] = useState(false);
	const titleRef = useRef<HTMLHeadingElement>(null);

	// Bralnik zaslona ob menjavi koraka začne pri naslovu
	useEffect(() => {
		titleRef.current?.focus();
	}, [step, testing]);

	async function finish(save: () => Promise<void>) {
		setSaving(true);
		setError("");
		try {
			await save();
			await refresh();
		} catch {
			setError("Shranjevanje ni uspelo. Poskusi znova.");
			setSaving(false);
		}
	}

	function handleSkip() {
		void finish(() => setOnboardingStatus(user.id, "skipped"));
	}

	function handleNext() {
		if (step === 1 && !level) {
			setError("Izberi raven, ki ti najbolj ustreza.");
			return;
		}
		if (step === 2) {
			if (!level || !goal) {
				setError("Izberi svoj dnevni cilj.");
				return;
			}
			void finish(() => saveLearningPreferences(user.id, level, goal));
			return;
		}
		setError("");
		setStep(step + 1);
	}

	function handleBack() {
		setError("");
		setStep(step - 1);
	}

	const titles = [
		`Živijo, ${user.displayName}!`,
		"Kakšno je tvoje znanje angleščine?",
		"Koliko želiš vaditi na dan?",
	];

	if (testing) {
		return (
			<main className="auth-layout">
				<section className="auth-card onboarding">
					<PlacementTest
						onFinish={(suggested) => {
							setLevel(suggested);
							setError("");
							setTesting(false);
						}}
						onCancel={() => setTesting(false)}
					/>
				</section>
			</main>
		);
	}

	return (
		<main className="auth-layout">
			<section className="auth-card onboarding" aria-busy={saving}>
				<div className="onboarding__top">
					<p className="onboarding__step">
						Korak {step + 1} od {STEP_COUNT}
					</p>
					<button
						data-ui-sound
						type="button"
						className="auth-link"
						onClick={handleSkip}
						disabled={saving}
					>
						Preskoči
					</button>
				</div>
				<div className="onboarding__dots" aria-hidden="true">
					{Array.from({ length: STEP_COUNT }, (_, index) => (
						<span
							key={index}
							className={
								index <= step
									? "onboarding__dot onboarding__dot--done"
									: "onboarding__dot"
							}
						/>
					))}
				</div>

				<h1 ref={titleRef} tabIndex={-1}>
					{titles[step]}
				</h1>

				{step === 0 && (
					<div className="onboarding__intro">
						<Tobi mood="cheer" size={120} />
						<p className="auth-description">
							Preden začneš, nastavi aplikacijo po svoje. Izberi
							raven, na kateri želiš vaditi, in koliko časa na dan
							želiš nameniti angleščini. Izbiro lahko kadarkoli
							spremeniš v profilu.
						</p>
					</div>
				)}

				{step === 1 && (
					<>
						<LevelChoice
							legend="Izberi raven"
							value={level}
							onChange={(next) => {
								setLevel(next);
								setError("");
							}}
						/>
						<p className="onboarding__test">
							Ne veš, katero raven izbrati?{" "}
							<button
								data-ui-sound
								type="button"
								className="auth-link"
								onClick={() => setTesting(true)}
							>
								Reši kratek test
							</button>
						</p>
					</>
				)}

				{step === 2 && (
					<GoalChoice
						legend="Izberi dnevni cilj"
						value={goal}
						onChange={(next) => {
							setGoal(next);
							setError("");
						}}
					/>
				)}

				{error && (
					<p className="auth-error onboarding__error" role="alert">
						{error}
					</p>
				)}

				<div className="onboarding__actions">
					{step > 0 && (
						<button
							data-ui-sound
							type="button"
							className="auth-button auth-button--secondary"
							onClick={handleBack}
							disabled={saving}
						>
							Nazaj
						</button>
					)}
					<button
						data-ui-sound
						type="button"
						className="auth-button"
						onClick={handleNext}
						disabled={saving}
					>
						{step === STEP_COUNT - 1
							? saving
								? "Shranjevanje…"
								: "Začni"
							: "Naprej"}
					</button>
				</div>
			</section>
		</main>
	);
}

export default Onboarding;
