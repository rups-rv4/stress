import { openmoji } from "../../data/images";
import { ACHIEVEMENTS, getEarnedAchievementIds } from "../../game/achievements";
import type { User } from "../../models/user";
import "./Achievements.css";

interface AchievementListProps {
	user: User;
}

// Pregled vseh dosežkov: najprej pridobljeni, nato zaklenjeni
function AchievementList({ user }: AchievementListProps) {
	const earned = getEarnedAchievementIds(user);
	const sorted = [
		...ACHIEVEMENTS.filter((achievement) => earned.has(achievement.id)),
		...ACHIEVEMENTS.filter((achievement) => !earned.has(achievement.id)),
	];

	return (
		<section
			className="achievements"
			id="dosezki"
			aria-labelledby="dosezki-naslov"
		>
			<h2 className="achievements__title" id="dosezki-naslov">
				Dosežki
				<span className="achievements__count">
					{earned.size} / {ACHIEVEMENTS.length}
				</span>
			</h2>
			<ul className="achievements__list">
				{sorted.map((achievement) => {
					const isEarned = earned.has(achievement.id);
					return (
						<li
							key={achievement.id}
							className={
								isEarned
									? "achievement"
									: "achievement achievement--locked"
							}
						>
							<span className="achievement__icon">
								<img
									src={achievement.icon}
									alt=""
									width={40}
									height={40}
								/>
								{!isEarned && (
									<img
										className="achievement__lock"
										src={openmoji("1F512")}
										alt=""
										width={20}
										height={20}
									/>
								)}
							</span>
							<span className="achievement__text">
								<span className="achievement__name">
									{achievement.titleSl}
								</span>
								<span className="achievement__description">
									{achievement.descriptionSl}
								</span>
							</span>
							<span className="achievement__status">
								{isEarned ? "Pridobljeno" : "Zaklenjeno"}
							</span>
						</li>
					);
				})}
			</ul>
		</section>
	);
}

export default AchievementList;
