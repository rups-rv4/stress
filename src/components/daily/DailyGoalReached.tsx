import { openmoji } from "../../data/images";
import { formatDays } from "../../game/streak";
import "./Daily.css";

function DailyGoalReached({ streak }: { streak: number }) {
	return (
		<div className="daily-reached" role="status">
			<img src={openmoji("1F525")} alt="" width={40} height={40} />
			<p>
				Dnevni cilj je dosežen! Tvoj niz: {formatDays(streak)} zapored.
			</p>
		</div>
	);
}

export default DailyGoalReached;
