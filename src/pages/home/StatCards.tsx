import { Link } from "react-router";
import { openmoji } from "../../data/images";
import { formatDailyGoal } from "../../data/learning";
import type { LevelSummary } from "../../game/overview";
import {
	DEFAULT_DAILY_GOAL,
	formatDays,
	getCurrentStreak,
	getTodayCount,
	toDateKey,
} from "../../game/streak";
import { getLevelProgress } from "../../game/xp";
import type { User } from "../../models/user";
import { plural } from "../../utils/plural";

interface StatCardsProps {
	user: User;
	levels: LevelSummary[];
	accuracy: number | null;
}

function Bar({
	value,
	max,
	label,
}: {
	value: number;
	max: number;
	label: string;
}) {
	return (
		<div
			className="progress"
			role="progressbar"
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={max}
			aria-valuenow={Math.min(value, max)}
		>
			<div
				className="progress__fill"
				style={{ width: `${Math.min(100, (value / max) * 100)}%` }}
			/>
		</div>
	);
}

function StatHead({
	icon,
	label,
	tone,
}: {
	icon: string;
	label: string;
	tone: string;
}) {
	return (
		<div className="stat__head">
			<span className={`stat__icon stat__icon--${tone}`}>
				<img src={openmoji(icon)} alt="" width={28} height={28} />
			</span>
			<h2 className="card__label">{label}</h2>
		</div>
	);
}

function StatCards({ user, levels, accuracy }: StatCardsProps) {
	const today = toDateKey(new Date());
	const xp = getLevelProgress(user.xp);
	const goal = user.dailyGoal ?? DEFAULT_DAILY_GOAL;
	const done = getTodayCount(user.dailyActivity, today);
	const streak = getCurrentStreak(user.streak, today);
	const lessonsDone = levels.reduce((sum, level) => sum + level.done, 0);
	const lessonCount = levels.reduce(
		(sum, level) => sum + level.lessons.length,
		0,
	);
	const stars = levels.reduce((sum, level) => sum + level.stars, 0);

	return (
		<section className="stats" aria-label="Statistika">
			<div className="card stat">
				<StatHead icon="2B50" label="Nivo" tone="xp" />
				<p className="stat__value">{xp.level}</p>
				<Bar
					value={xp.current}
					max={xp.needed}
					label={`Napredek do nivoja ${xp.level + 1}`}
				/>
				<p className="stat__hint">
					{xp.current} / {xp.needed} XP do nivoja {xp.level + 1}
				</p>
			</div>

			<div className="card stat">
				<StatHead icon="1F525" label="Niz" tone="streak" />
				<p className="stat__value">{formatDays(streak)}</p>
				<p className="stat__hint">
					Najdaljši niz: {formatDays(user.streak?.best ?? 0)}
				</p>
			</div>

			<div className="card stat">
				<StatHead icon="1F3AF" label="Danes" tone="goal" />
				<p className="stat__value">
					{done} / {goal}
				</p>
				<Bar value={done} max={goal} label="Napredek dnevnega cilja" />
				<p className="stat__hint">
					{done >= goal
						? "Dnevni cilj je dosežen."
						: `Še ${formatDailyGoal(goal - done)} do cilja.`}
				</p>
				{user.dailyGoal === null && (
					<Link data-ui-sound className="stat__link" to="/profil">
						Izberi svoj dnevni cilj
					</Link>
				)}
			</div>

			<div className="card stat">
				<StatHead icon="1F4D6" label="Lekcije" tone="lessons" />
				<p className="stat__value">
					{lessonsDone} / {lessonCount}
				</p>
				<Bar
					value={lessonsDone}
					max={lessonCount}
					label="Končane lekcije"
				/>
				<p className="stat__hint">
					{plural(stars, [
						"zvezdica",
						"zvezdici",
						"zvezdice",
						"zvezdic",
					])}
				</p>
				{accuracy !== null && (
					<p className="stat__hint stat__hint--tight">
						Natančnost {Math.round(accuracy * 100)}&nbsp;%
					</p>
				)}
			</div>
		</section>
	);
}

export default StatCards;
