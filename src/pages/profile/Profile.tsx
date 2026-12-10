import { useState, type ComponentType } from "react";
import { Link } from "react-router";
import AchievementList from "../../components/achievements/AchievementList";
import ReviewList from "../../components/review/ReviewList";
import {
	MoonIcon,
	MonitorIcon,
	RewardIcon,
	SunIcon,
	type IconProps,
} from "../../components/icons";
import { getAuthErrorMessage, logOut } from "../../auth/auth";
import { lessons } from "../../data/lessons";
import { getAvatar } from "../../data/avatars";
import {
	getCompletedCount,
	getTotalStars,
	type ColorMode,
	type User,
} from "../../models/user";
import { useProgress } from "../../hooks/useProgress";
import { saveColorMode } from "../../services/preferences";
import { applyColorMode, writeStoredColorMode } from "../../theme/colorMode";
import LearningSettings from "./LearningSettings";
import "./Profile.css";

interface ProfileProps {
	user: User;
	onEdit?: () => void;
}

const COLOR_MODES: {
	id: ColorMode;
	label: string;
	Icon: ComponentType<IconProps>;
}[] = [
	{ id: "light", label: "Svetlo", Icon: SunIcon },
	{ id: "dark", label: "Temno", Icon: MoonIcon },
	{ id: "system", label: "Sistem", Icon: MonitorIcon },
];

function Profile({ user, onEdit }: ProfileProps) {
	const { refresh } = useProgress();
	const [logoutError, setLogoutError] = useState("");
	const [signingOut, setSigningOut] = useState(false);
	const [colorMode, setColorMode] = useState<ColorMode>(user.colorMode);
	const [savingColorMode, setSavingColorMode] = useState(false);
	const [colorModeStatus, setColorModeStatus] = useState("");
	const [colorModeError, setColorModeError] = useState("");

	async function handleColorModeChange(next: ColorMode) {
		if (next === colorMode || savingColorMode) return;

		const previous = colorMode;
		// Videz zamenjamo takoj; ob napaki ga vrnemo na prejšnjo vrednost.
		setColorMode(next);
		setColorModeError("");
		setColorModeStatus("Shranjujem…");
		applyColorMode(next);
		writeStoredColorMode(next);
		setSavingColorMode(true);

		try {
			await saveColorMode(user.id, next);
			await refresh();
			setColorModeStatus("Izbira je shranjena.");
		} catch {
			setColorMode(previous);
			applyColorMode(previous);
			writeStoredColorMode(previous);
			setColorModeStatus("");
			setColorModeError("Izbire ni bilo mogoče shraniti. Poskusi znova.");
		} finally {
			setSavingColorMode(false);
		}
	}

	async function handleLogOut() {
		setSigningOut(true);
		setLogoutError("");
		try {
			await logOut();
		} catch (error) {
			setLogoutError(getAuthErrorMessage(error));
			setSigningOut(false);
		}
	}

	const logoutButton = (
		<>
			{logoutError && (
				<p className="auth-error" role="alert">
					{logoutError}
				</p>
			)}
			<button
				data-ui-sound
				className="profile__logout"
				onClick={handleLogOut}
				disabled={signingOut}
			>
				{signingOut ? "Odjavljanje…" : "Odjavi se"}
			</button>
		</>
	);

	const completed = getCompletedCount(user);
	const stars = getTotalStars(user);
	const percent =
		lessons.length === 0
			? 0
			: Math.round((completed / lessons.length) * 100);
	const avatar = getAvatar(user.avatar);

	return (
		<section className="profile">
			{/* Okvir je na ovoju, img ne podpira ::before/::after */}
			<span
				className={`profile__avatar-frame frame--${user.activeFrame}`}
			>
				<img
					className="profile__avatar"
					src={avatar.image}
					alt={avatar.name}
				/>
			</span>
			<h1 className="profile__name">{user.displayName}</h1>

			<section className="profile__stats">
				<div className="profile__stat">
					<span className="profile__value">
						{completed}/{lessons.length}
					</span>
					<span className="profile__label">Končane</span>
				</div>
				<div className="profile__stat">
					<span className="profile__value">
						<RewardIcon kind="star" /> {stars}
					</span>
					<span className="profile__label">Zvezdice</span>
				</div>
				<div className="profile__stat">
					<span className="profile__value">
						<RewardIcon kind="shell" /> {user.shells}
					</span>
					<span className="profile__label">Školjke</span>
				</div>
			</section>

			<Link
				data-ui-sound
				className="profile__shop-link"
				to="/nagrade?tab=trgovina"
			>
				Okrasi svoj profil z okvirji in temami →
			</Link>
			<Link data-ui-sound className="profile__shop-link" to="/razred">
				{user.classCode
					? "Lestvica razreda →"
					: "Ustvari ali se pridruži razredu →"}
			</Link>

			<div className="profile__progress">
				<div
					className="profile__bar"
					style={{ width: `${percent}%` }}
				/>
			</div>
			<p className="profile__percent">{percent}% poti</p>

			<AchievementList user={user} />

			<ReviewList uid={user.id} />

			<h2 className="profile__info-title">Moji podatki</h2>
			<section className="profile__info">
				<dl>
					<dt>Ime in priimek</dt>
					<dd>
						{user.firstName} {user.lastName}
					</dd>
					<dt>Uporabniško ime</dt>
					<dd>{user.displayName}</dd>
					<dt>E-pošta</dt>
					<dd>{user.email}</dd>
					<dt>Maskota Tobi</dt>
					<dd>{user.hideMascot ? "skrita" : "prikazana"}</dd>
				</dl>
			</section>

			<LearningSettings user={user} />

			<section
				className="profile__appearance"
				aria-labelledby="profile-appearance-title"
			>
				<h2
					id="profile-appearance-title"
					className="profile__info-title"
				>
					Videz
				</h2>
				<p className="profile__appearance-description">
					Izberi svetlo ali temno shemo. »Sistem« sledi nastavitvi
					naprave.
				</p>
				<div
					className="profile__mode"
					role="group"
					aria-labelledby="profile-appearance-title"
				>
					{COLOR_MODES.map(({ Icon, ...option }) => (
						<button
							key={option.id}
							type="button"
							data-ui-sound
							className={
								colorMode === option.id
									? "profile__mode-button profile__mode-button--active"
									: "profile__mode-button"
							}
							aria-pressed={colorMode === option.id}
							disabled={savingColorMode}
							onClick={() =>
								void handleColorModeChange(option.id)
							}
						>
							<Icon />
							<span>{option.label}</span>
						</button>
					))}
				</div>
				<p
					className={
						colorModeError
							? "profile__appearance-status profile__appearance-status--error"
							: "profile__appearance-status"
					}
					role={colorModeError ? "alert" : "status"}
					aria-live="polite"
				>
					{colorModeError ||
						(savingColorMode
							? "Shranjujem…"
							: colorModeStatus ||
								"Izbira se shrani v tvoj profil.")}
				</p>
			</section>

			{onEdit && (
				<button
					className="profile__edit"
					data-ui-sound
					onClick={onEdit}
				>
					Uredi profil
				</button>
			)}

			{logoutButton}
		</section>
	);
}

export default Profile;
