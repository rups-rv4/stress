import { useState, type SubmitEvent } from "react";
import {
	GoalChoice,
	LevelChoice,
} from "../../components/learning/LearningChoices";
import {
	formatDailyGoal,
	getDailyGoal,
	getLearningLevel,
} from "../../data/learning";
import PlacementTest from "../../components/placement/PlacementTest";
import { useProgress } from "../../hooks/useProgress";
import type { LearningLevel, User } from "../../models/user";
import { saveLearningPreferences } from "../../services/learning";
import "./LearningSettings.css";

function LearningSettings({ user }: { user: User }) {
	const { refresh } = useProgress();
	const [editing, setEditing] = useState(false);
	const [testing, setTesting] = useState(false);
	const [level, setLevel] = useState<LearningLevel | null>(
		user.learningLevel,
	);
	const [goal, setGoal] = useState<number | null>(user.dailyGoal);
	const [saving, setSaving] = useState(false);
	const [error, setError] = useState("");

	const currentLevel = getLearningLevel(user.learningLevel);
	const currentGoal = getDailyGoal(user.dailyGoal);

	function startEditing() {
		setLevel(user.learningLevel);
		setGoal(user.dailyGoal);
		setError("");
		setEditing(true);
	}

	function finishTest(suggested: LearningLevel) {
		startEditing();
		setLevel(suggested);
		setTesting(false);
	}

	async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!level || !goal) {
			setError("Izberi raven in dnevni cilj.");
			return;
		}

		setSaving(true);
		setError("");
		try {
			await saveLearningPreferences(user.id, level, goal);
			await refresh();
			setEditing(false);
		} catch {
			setError("Shranjevanje ni uspelo. Poskusi znova.");
		} finally {
			setSaving(false);
		}
	}

	return (
		<>
			<h2 className="profile__info-title">Učenje</h2>
			<section className="profile__info">
				{testing ? (
					<PlacementTest
						onFinish={finishTest}
						onCancel={() => setTesting(false)}
					/>
				) : editing ? (
					<form className="learning-settings" onSubmit={handleSubmit}>
						<fieldset
							disabled={saving}
							className="learning-settings__fields"
						>
							<LevelChoice
								legend="Raven"
								value={level}
								onChange={setLevel}
							/>
							<GoalChoice
								legend="Dnevni cilj"
								value={goal}
								onChange={setGoal}
							/>

							{error && (
								<p className="auth-error" role="alert">
									{error}
								</p>
							)}

							<div className="learning-settings__actions">
								<button
									data-ui-sound
									type="button"
									className="profile__logout"
									onClick={() => setEditing(false)}
								>
									Prekliči
								</button>
								<button
									data-ui-sound
									type="submit"
									className="profile__edit"
								>
									{saving ? "Shranjevanje…" : "Shrani"}
								</button>
							</div>
						</fieldset>
					</form>
				) : (
					<>
						<dl>
							<dt>Raven</dt>
							<dd>
								{currentLevel
									? `${currentLevel.id}, ${currentLevel.title.toLowerCase()}`
									: "ni izbrana"}
							</dd>
							<dt>Dnevni cilj</dt>
							<dd>
								{currentGoal
									? `${formatDailyGoal(currentGoal.activities)} na dan`
									: "ni izbran"}
							</dd>
						</dl>
						<button
							data-ui-sound
							type="button"
							className="learning-settings__change auth-link"
							onClick={startEditing}
						>
							{currentLevel && currentGoal
								? "Spremeni raven in cilj"
								: "Izberi raven in cilj"}
						</button>
						<button
							data-ui-sound
							type="button"
							className="learning-settings__change auth-link"
							onClick={() => setTesting(true)}
						>
							Reši uvrstitveni test
						</button>
					</>
				)}
			</section>
		</>
	);
}

export default LearningSettings;
