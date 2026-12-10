import {
	DAILY_GOALS,
	LEARNING_LEVELS,
	formatDailyGoal,
} from "../../data/learning";
import type { LearningLevel } from "../../models/user";
import "./LearningChoices.css";

interface LevelChoiceProps {
	value: LearningLevel | null;
	onChange: (level: LearningLevel) => void;
	legend: string;
}

export function LevelChoice({ value, onChange, legend }: LevelChoiceProps) {
	return (
		<fieldset className="learning-choices">
			<legend>{legend}</legend>
			{LEARNING_LEVELS.map((level) => (
				<label key={level.id} className="learning-choice">
					<input
						data-ui-sound
						type="radio"
						name="learningLevel"
						value={level.id}
						checked={value === level.id}
						onChange={() => onChange(level.id)}
					/>
					<span className="learning-choice__body">
						<span className="learning-choice__badge">
							{level.id}
						</span>
						<span className="learning-choice__title">
							{level.title}
						</span>
						<span className="learning-choice__description">
							{level.description}
						</span>
					</span>
				</label>
			))}
		</fieldset>
	);
}

interface GoalChoiceProps {
	value: number | null;
	onChange: (activities: number) => void;
	legend: string;
}

export function GoalChoice({ value, onChange, legend }: GoalChoiceProps) {
	return (
		<fieldset className="learning-choices">
			<legend>{legend}</legend>
			{DAILY_GOALS.map((goal) => (
				<label key={goal.activities} className="learning-choice">
					<input
						data-ui-sound
						type="radio"
						name="dailyGoal"
						value={goal.activities}
						checked={value === goal.activities}
						onChange={() => onChange(goal.activities)}
					/>
					<span className="learning-choice__body">
						<span className="learning-choice__badge">
							{goal.activities}
						</span>
						<span className="learning-choice__title">
							{goal.title}
						</span>
						<span className="learning-choice__description">
							{formatDailyGoal(goal.activities)}, približno{" "}
							{goal.minutes} minut na dan
						</span>
					</span>
				</label>
			))}
		</fieldset>
	);
}
