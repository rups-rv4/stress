import { Link } from "react-router";
import { formatDailyGoal } from "../../data/learning";
import { openmoji } from "../../data/images";
import {
	DEFAULT_DAILY_GOAL,
	formatDays,
	getCurrentStreak,
	getTodayCount,
	toDateKey,
} from "../../game/streak";
import { useProgress } from "../../hooks/useProgress";
import "./Daily.css";

function DailyGoalCard() {
	const { user } = useProgress();
	if (!user) return null;

	const today = toDateKey(new Date());
	const goal = user.dailyGoal ?? DEFAULT_DAILY_GOAL;
	const done = getTodayCount(user.dailyActivity, today);
	const streak = getCurrentStreak(user.streak, today);
	const reachedToday = user.streak?.lastDate === today;
	const percent = Math.min(100, Math.round((done / goal) * 100));

	return (
		<div className="card daily-goal">
			<h2 className="card__label">Dnevni cilj</h2>
			<p className="daily-goal__count">
				{done} / {formatDailyGoal(goal)}
			</p>
			<div
				className="progress"
				role="progressbar"
				aria-label="Napredek dnevnega cilja"
				aria-valuemin={0}
				aria-valuemax={goal}
				aria-valuenow={Math.min(done, goal)}
			>
				<div
					className="progress__fill"
					style={{ width: `${percent}%` }}
				/>
			</div>
			<p className="daily-goal__hint">
				{reachedToday || done >= goal
					? "Cilj za danes je dosežen."
					: `Do cilja ti manjka še ${formatDailyGoal(goal - done)}.`}
			</p>

			<div className="daily-goal__streak">
				<img src={openmoji("1F525")} alt="" width={40} height={40} />
				<div>
					<p className="daily-goal__streak-value">
						{formatDays(streak)} zapored
					</p>
					<p className="daily-goal__streak-best">
						{streak === 0 && !reachedToday
							? "Doseži cilj in začni nov niz."
							: `Najdaljši niz: ${formatDays(user.streak?.best ?? 0)}`}
					</p>
				</div>
			</div>

			{user.dailyGoal === null && (
				<Link data-ui-sound className="daily-goal__link" to="/profil">
					Izberi svoj dnevni cilj
				</Link>
			)}
		</div>
	);
}

export default DailyGoalCard;
