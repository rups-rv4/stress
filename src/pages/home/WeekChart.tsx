import {
	DEFAULT_DAILY_GOAL,
	getWeekActivity,
	toDateKey,
} from "../../game/streak";
import type { User } from "../../models/user";
import { plural } from "../../utils/plural";

function dayName(dateKey: string, today: string): string {
	if (dateKey === today) return "danes";
	const [year, month, day] = dateKey.split("-").map(Number);
	return new Date(year, month - 1, day).toLocaleDateString("sl-SI", {
		weekday: "short",
	});
}

function formatGames(count: number) {
	return plural(count, ["igra", "igri", "igre", "iger"]);
}

// Stolpični graf odigranih iger v zadnjih 7 dneh s črto dnevnega cilja
function WeekChart({ user }: { user: User }) {
	const today = toDateKey(new Date());
	const week = getWeekActivity(user.activityWeek, user.dailyActivity, today);
	const goal = user.dailyGoal ?? DEFAULT_DAILY_GOAL;
	const max = Math.max(goal, ...week.map((day) => day.count), 1);
	const total = week.reduce((sum, day) => sum + day.count, 0);
	const goalDays = week.filter((day) => day.count >= goal).length;

	return (
		<section className="card week" aria-labelledby="week-title">
			<div className="week__head">
				<h2 className="card__label" id="week-title">
					Zadnjih 7 dni
				</h2>
				<p className="week__summary">
					{formatGames(total)}, cilj dosežen{" "}
					{plural(goalDays, ["dan", "dneva", "dnevi", "dni"])}
				</p>
			</div>

			<div className="week__chart">
				<div
					className="week__goal"
					style={{ bottom: `${(goal / max) * 100}%` }}
					aria-hidden="true"
				>
					<span>cilj {goal}</span>
				</div>
				<ol className="week__bars">
					{week.map((day) => (
						<li key={day.date} className="week__day">
							<span className="week__bar-area">
								<span
									className={
										day.count >= goal
											? "week__bar week__bar--goal"
											: "week__bar"
									}
									style={{
										height: `${(day.count / max) * 100}%`,
									}}
								/>
							</span>
							<span className="week__count" aria-hidden="true">
								{day.count}
							</span>
							<span className="week__label">
								{dayName(day.date, today)}
								<span className="visually-hidden">
									: {formatGames(day.count)}
								</span>
							</span>
						</li>
					))}
				</ol>
			</div>
		</section>
	);
}

export default WeekChart;
