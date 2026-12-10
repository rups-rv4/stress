import { openmoji } from "../../data/images";
import "./Xp.css";

function LevelUp({ level }: { level: number }) {
	return (
		<div className="level-up" role="status">
			<img src={openmoji("1F389")} alt="" width={40} height={40} />
			<p>Nov nivo! Zdaj si na nivoju {level}.</p>
		</div>
	);
}

export default LevelUp;
