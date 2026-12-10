import { useRef, useState, type ComponentType, type MouseEvent } from "react";
import { NavLink, useLocation, useNavigate } from "react-router";
import { getAvatar } from "../../data/avatars";
import { useModalFocus } from "../../hooks/useModalFocus";
import { useProgress } from "../../hooks/useProgress";
import LevelBadge from "../xp/LevelBadge";
import {
	BookIcon,
	RouteIcon,
	StarIcon,
	TrophyIcon,
	type IconProps,
} from "../icons";
import "./Navbar.css";

const LINKS: {
	to: string;
	label: string;
	Icon: ComponentType<IconProps>;
}[] = [
	{ to: "/", label: "Učna pot", Icon: RouteIcon },
	{ to: "/matura", label: "Matura", Icon: BookIcon },
	{ to: "/razred", label: "Razred", Icon: TrophyIcon },
	{ to: "/nagrade", label: "Nagrade", Icon: StarIcon },
];

function navClass(isActive: boolean): string {
	return isActive ? "app-nav__link active" : "app-nav__link";
}

function Navbar() {
	const navigate = useNavigate();
	const { pathname } = useLocation();
	const { user } = useProgress();
	const inLessonGame = /^\/lekcija\/[^/]+\/igra\//.test(pathname);
	const inMaturaGame = /^\/matura\/[^/]+\/vaje/.test(pathname);
	const inGame = inLessonGame || inMaturaGame;
	const inLesson = pathname.startsWith("/lekcija/");
	// Kam želi uporabnik, dokler ne potrdi odhoda iz igre
	const [pendingPath, setPendingPath] = useState<string | null>(null);
	const leaveDialogRef = useRef<HTMLDivElement>(null);
	// Escape pomeni »Ostani«
	useModalFocus(leaveDialogRef, pendingPath !== null, () =>
		setPendingPath(null),
	);

	function handleClick(event: MouseEvent, to: string) {
		if (!inGame) return;
		event.preventDefault();
		setPendingPath(to);
	}

	function leaveGame() {
		if (pendingPath) navigate(pendingPath);
		setPendingPath(null);
	}

	return (
		<>
			<header className="app-topbar">
				<NavLink
					to="/"
					className="app-topbar__brand"
					data-ui-sound
					onClick={(event) => handleClick(event, "/")}
				>
					Stress
				</NavLink>
				{user && (
					<div className="app-topbar__level">
						<LevelBadge xp={user.xp} />
					</div>
				)}
			</header>

			<nav className="app-nav" aria-label="Glavna navigacija">
				<NavLink
					to="/"
					className="app-nav__brand"
					data-ui-sound
					onClick={(event) => handleClick(event, "/")}
				>
					Stress
				</NavLink>
				<p className="app-nav__tagline">Učenje angleščine</p>

				<div className="app-nav__links">
					{LINKS.map(({ Icon, ...link }) => (
						<NavLink
							key={link.to}
							to={link.to}
							end={link.to === "/"}
							className={({ isActive }) =>
								navClass(
									isActive || (link.to === "/" && inLesson),
								)
							}
							data-ui-sound
							onClick={(event) => handleClick(event, link.to)}
						>
							<Icon className="app-nav__icon" />
							<span>{link.label}</span>
						</NavLink>
					))}
				</div>

				{user && (
					<div className="app-nav__level">
						<LevelBadge xp={user.xp} />
					</div>
				)}

				{user && (
					<NavLink
						to="/profil"
						className={({ isActive }) =>
							`app-nav__link app-nav__profile${isActive ? " active" : ""}`
						}
						data-ui-sound
						aria-label="Moj profil"
						title="Moj profil"
						onClick={(event) => handleClick(event, "/profil")}
					>
						{/* Okvir je na ovoju, img ne podpira ::before/::after */}
						<span
							className={`app-nav__avatar-frame frame--${user.activeFrame}`}
						>
							<img src={getAvatar(user.avatar).image} alt="" />
						</span>
						<span className="app-nav__profile-text">
							<span className="app-nav__profile-name">
								{user.displayName}
							</span>
							<span className="app-nav__profile-label">
								Profil
							</span>
						</span>
					</NavLink>
				)}
			</nav>

			{pendingPath !== null && (
				<div className="leave-dialog__backdrop">
					<div
						ref={leaveDialogRef}
						className="leave-dialog"
						role="alertdialog"
						aria-modal="true"
						aria-labelledby="leave-title"
					>
						<h2 id="leave-title">Res želiš zapustiti igro?</h2>
						<p>Tvoj napredek v tej igri se ne bo shranil</p>
						<div className="leave-dialog__actions">
							<button
								className="leave-dialog__stay"
								data-ui-sound
								onClick={() => setPendingPath(null)}
								data-autofocus
							>
								Ostani
							</button>
							<button
								className="leave-dialog__leave"
								data-ui-sound
								onClick={leaveGame}
							>
								Zapusti
							</button>
						</div>
					</div>
				</div>
			)}
		</>
	);
}

export default Navbar;
