import { getLevelProgress } from "../../game/xp";
import "./Xp.css";

function LevelBadge({ xp }: { xp: number }) {
	const { level, current, needed } = getLevelProgress(xp);
	const label = `Nivo ${level}, ${current} od ${needed} XP do nivoja ${level + 1}`;

	return (
		<div className="level-badge" title={label}>
			<span className="level-badge__level" aria-hidden="true">
				Nivo {level}
			</span>
			<span
				className="level-badge__bar"
				role="progressbar"
				aria-label={label}
				aria-valuemin={0}
				aria-valuemax={needed}
				aria-valuenow={current}
			>
				<span
					className="level-badge__fill"
					style={{ width: `${(current / needed) * 100}%` }}
				/>
			</span>
			<span className="level-badge__xp" aria-hidden="true">
				{current} / {needed} XP
			</span>
		</div>
	);
}

export default LevelBadge;
