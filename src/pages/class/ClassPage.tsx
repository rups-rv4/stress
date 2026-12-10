import { useEffect, useState, type SubmitEvent } from "react";
import { db } from "../../firebase";
import { getAvatar } from "../../data/avatars";
import {
	CLASS_CODE_LENGTH,
	CLASS_NAME_MAX,
	formatWeekRange,
	getWeekStart,
	getWeeklyLeaderboard,
	normalizeClassCode,
} from "../../game/class";
import { useProgress } from "../../hooks/useProgress";
import type { ClassInfo, ClassMember } from "../../models/class";
import {
	createClass,
	joinClass,
	leaveClass,
	loadClass,
	loadClassMembers,
} from "../../services/class";
import { plural } from "../../utils/plural";
import "./ClassPage.css";

type BusyAction = "create" | "join" | "leave";

function getActionError(error: unknown): string {
	if (error instanceof Error) {
		switch (error.message) {
			case "invalid-name":
				return "Ime razreda mora imeti 1–40 znakov.";
			case "invalid-code":
				return "Koda razreda naj ima 6 znakov.";
			case "class-not-found":
				return "Razreda s to kodo ni. Preveri, ali je koda pravilna.";
			case "class-code-taken":
				return "Kode ni bilo mogoče ustvariti. Poskusi znova.";
			case "invalid-profile":
				return "Profil še ni pripravljen. Osveži stran in poskusi znova.";
			case "not-in-class":
				return "Razred je že zapuščen. Osveži stran.";
		}
	}
	return "Zahteve ni bilo mogoče dokončati. Poskusi znova.";
}

function ClassPage() {
	const { user, refresh } = useProgress();
	const classCode = user?.classCode ?? null;
	const [info, setInfo] = useState<ClassInfo | null>(null);
	const [members, setMembers] = useState<ClassMember[] | null>(null);
	const [loadedCode, setLoadedCode] = useState<string | null>(null);
	const [refreshIndex, setRefreshIndex] = useState(0);
	const [refreshing, setRefreshing] = useState(false);
	const [busy, setBusy] = useState<BusyAction | null>(null);
	const [error, setError] = useState("");
	const [name, setName] = useState("");
	const [code, setCode] = useState("");
	const [copied, setCopied] = useState(false);
	const [confirmLeave, setConfirmLeave] = useState(false);

	useEffect(() => {
		if (!classCode) return;
		let active = true;
		Promise.all([
			loadClass(db, classCode),
			loadClassMembers(db, classCode),
		]).then(
			([loadedInfo, loadedMembers]) => {
				if (!active) return;
				setInfo(loadedInfo);
				setMembers(loadedMembers);
				setError(
					loadedInfo ? "" : "Razreda s to kodo ni bilo mogoče najti.",
				);
				setLoadedCode(classCode);
				setRefreshing(false);
			},
			() => {
				if (!active) return;
				setInfo(null);
				setMembers(null);
				setError(
					"Lestvice razreda ni bilo mogoče naložiti. Poskusi znova.",
				);
				setLoadedCode(classCode);
				setRefreshing(false);
			},
		);
		return () => {
			active = false;
		};
	}, [classCode, refreshIndex]);

	if (!user) return <p role="status">Nalaganje…</p>;

	const loadedInfo = info?.code === classCode ? info : null;
	const loadedMembers =
		info?.code === classCode && loadedCode === classCode ? members : null;
	const loading = classCode !== null && loadedCode !== classCode;
	const weekStart = getWeekStart(new Date());
	const entries = loadedMembers
		? getWeeklyLeaderboard(loadedMembers, weekStart)
		: [];

	async function handleCreate(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!user) return;
		setBusy("create");
		setError("");
		try {
			await createClass(db, user, name);
			setName("");
			setLoadedCode(null);
			await refresh();
		} catch (createError) {
			setError(getActionError(createError));
		} finally {
			setBusy(null);
		}
	}

	async function handleJoin(event: SubmitEvent<HTMLFormElement>) {
		event.preventDefault();
		if (!user) return;
		setBusy("join");
		setError("");
		try {
			await joinClass(db, user, code);
			setCode("");
			setLoadedCode(null);
			await refresh();
		} catch (joinError) {
			setError(getActionError(joinError));
		} finally {
			setBusy(null);
		}
	}

	async function handleLeave() {
		if (!user || !loadedInfo) return;
		setBusy("leave");
		setError("");
		try {
			await leaveClass(db, user.id, loadedInfo.code);
			setInfo(null);
			setMembers(null);
			setLoadedCode(null);
			setRefreshing(false);
			setConfirmLeave(false);
			await refresh();
		} catch (leaveError) {
			setError(getActionError(leaveError));
		} finally {
			setBusy(null);
		}
	}

	async function copyCode() {
		if (!loadedInfo) return;
		try {
			await navigator.clipboard.writeText(loadedInfo.code);
			setCopied(true);
		} catch {
			setCopied(false);
			setError("Kode ni bilo mogoče kopirati. Prepisati jo moraš ročno.");
		}
	}

	function refreshBoard() {
		setRefreshing(true);
		setRefreshIndex((value) => value + 1);
	}

	return (
		<main className="class-page">
			<h1 className="class-page__title">Lestvica razreda</h1>

			{error && (
				<p className="auth-error" role="alert">
					{error}
				</p>
			)}

			{loading ? (
				<p role="status">Nalaganje razreda…</p>
			) : loadedInfo ? (
				<section className="class-panel" aria-labelledby="class-name">
					<header className="class-panel__header">
						<p className="class-panel__label">Tvoj razred</p>
						<h2 id="class-name">{loadedInfo.name}</h2>
						<p className="class-panel__week">
							Tedenska lestvica po XP ·{" "}
							{formatWeekRange(weekStart)}
						</p>
					</header>

					<div className="class-panel__code-row">
						<div>
							<span className="class-panel__code-label">
								Koda razreda
							</span>
							<code className="class-panel__code">
								{loadedInfo.code}
							</code>
						</div>
						<button
							type="button"
							data-ui-sound
							className="class-panel__copy"
							onClick={() => void copyCode()}
						>
							{copied ? "Kopirano ✓" : "Kopiraj kodo"}
						</button>
					</div>

					<div className="class-panel__board-head">
						<h3>Ta teden</h3>
						<span className="class-panel__count">
							{plural(loadedMembers?.length ?? 0, [
								"član",
								"člana",
								"člani",
								"članov",
							])}
						</span>
						<button
							type="button"
							data-ui-sound
							className="class-panel__refresh"
							disabled={refreshing}
							onClick={refreshBoard}
						>
							{refreshing ? "Osvežujem…" : "Osveži"}
						</button>
					</div>

					{loadedMembers === null ? (
						<p role="status">Nalaganje lestvice…</p>
					) : entries.length === 0 ? (
						<p className="class-panel__empty">
							V razredu še ni članov.
						</p>
					) : (
						<ol className="class-board">
							{entries.map((member, index) => {
								const avatar = getAvatar(member.avatar);
								const isMe = member.userId === user.id;
								return (
									<li
										key={member.userId}
										className={
											isMe
												? "class-board__row class-board__row--me"
												: "class-board__row"
										}
									>
										<span className="class-board__rank">
											{index + 1}.
										</span>
										<img
											className="class-board__avatar"
											src={avatar.image}
											alt={avatar.name}
										/>
										<span className="class-board__name">
											{member.displayName}
											{isMe && (
												<span className="class-board__you">
													{" "}
													(ti)
												</span>
											)}
										</span>
										<span className="class-board__xp">
											{member.xpWeek} XP
										</span>
									</li>
								);
							})}
						</ol>
					)}

					<p className="class-panel__privacy">
						Na lestvici so prikazani samo uporabniško ime, avatar in
						XP tega tedna.
					</p>

					<div className="class-panel__leave">
						{confirmLeave ? (
							<>
								<span>Res želiš zapustiti razred?</span>
								<button
									type="button"
									data-ui-sound
									className="class-panel__danger"
									disabled={busy === "leave"}
									onClick={() => void handleLeave()}
								>
									{busy === "leave"
										? "Zapuščam…"
										: "Da, zapusti"}
								</button>
								<button
									type="button"
									data-ui-sound
									disabled={busy === "leave"}
									onClick={() => setConfirmLeave(false)}
								>
									Prekliči
								</button>
							</>
						) : (
							<button
								type="button"
								data-ui-sound
								className="class-panel__leave-button"
								onClick={() => setConfirmLeave(true)}
							>
								Zapusti razred
							</button>
						)}
					</div>
				</section>
			) : (
				<>
					<p className="class-page__intro">
						Primerjaj se s sošolci. Vsak teden se lestvica začne
						znova, na njej pa so samo uporabniško ime, avatar in XP.
					</p>

					<div className="class-setup">
						<section className="class-setup__card">
							<h2>Ustvari razred</h2>
							<p>Ustvari razred in deli kodo s sošolci.</p>
							<form onSubmit={handleCreate}>
								<label className="class-setup__field">
									Ime razreda
									<input
										value={name}
										onChange={(event) =>
											setName(event.target.value)
										}
										maxLength={CLASS_NAME_MAX}
										placeholder="npr. 3. A"
										required
									/>
								</label>
								<button
									type="submit"
									data-ui-sound
									disabled={busy !== null}
								>
									{busy === "create"
										? "Ustvarjam…"
										: "Ustvari razred"}
								</button>
							</form>
						</section>

						<section className="class-setup__card">
							<h2>Pridruži se razredu</h2>
							<p>
								Vnesi kodo razreda, ki ti jo je posredoval
								sošolec.
							</p>
							<form onSubmit={handleJoin}>
								<label className="class-setup__field">
									Koda razreda
									<input
										value={code}
										onChange={(event) =>
											setCode(
												normalizeClassCode(
													event.target.value,
												),
											)
										}
										maxLength={CLASS_CODE_LENGTH}
										placeholder="ABC234"
										autoCapitalize="characters"
										autoComplete="off"
										spellCheck={false}
										required
									/>
								</label>
								<button
									type="submit"
									data-ui-sound
									disabled={
										busy !== null ||
										code.length !== CLASS_CODE_LENGTH
									}
								>
									{busy === "join"
										? "Pridružujem se…"
										: "Pridruži se"}
								</button>
							</form>
						</section>
					</div>
				</>
			)}
		</main>
	);
}

export default ClassPage;
