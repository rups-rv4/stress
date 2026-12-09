import { useEffect } from "react";
import { Link } from "react-router";
import { useProgress } from "../../hooks/useProgress";
import "./Achievements.css";

const VISIBLE_MS = 6000;

// Obvestilo o novem dosežku. Če jih je več, se prikažejo eden za drugim.
function AchievementToast() {
	const { newAchievements, dismissAchievement } = useProgress();
	const achievement = newAchievements[0];

	useEffect(() => {
		if (!achievement) return;
		const timer = setTimeout(dismissAchievement, VISIBLE_MS);
		return () => clearTimeout(timer);
	}, [achievement, dismissAchievement]);

	if (!achievement) return null;

	return (
		<div className="achievement-toast" role="status" aria-live="polite">
			<img src={achievement.icon} alt="" width={48} height={48} />
			<div className="achievement-toast__text">
				<p className="achievement-toast__eyebrow">Nov dosežek!</p>
				<p className="achievement-toast__title">
					{achievement.titleSl}
				</p>
				<p className="achievement-toast__description">
					{achievement.descriptionSl}
				</p>
				<Link
					className="achievement-toast__link"
					to="/profil#dosezki"
					onClick={dismissAchievement}
				>
					Vsi dosežki
				</Link>
			</div>
			<button
				type="button"
				className="achievement-toast__close"
				aria-label="Zapri obvestilo"
				data-ui-sound
				onClick={dismissAchievement}
			>
				×
			</button>
		</div>
	);
}

export default AchievementToast;
