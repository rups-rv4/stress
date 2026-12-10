import { useEffect, useState } from "react";
import type { User as AuthUser } from "firebase/auth";
import {
	Navigate,
	Outlet,
	Route,
	Routes,
	useNavigate,
	useParams,
} from "react-router";
import { getAuthErrorMessage, logIn, logOut, register } from "./auth/auth";
import { useAuth } from "./hooks/useAuth";
import { useColorMode } from "./hooks/useColorMode";
import { useScrollToTop } from "./hooks/useScrollToTop";
import { useUiAudio } from "./hooks/useUiAudio";
import AchievementToast from "./components/achievements/AchievementToast";
import LessonAccess from "./components/lesson/LessonAccess";
import Navbar from "./components/navbar/Navbar";
import Footer from "./components/footer/Footer";
import AuthPage, { type AuthFormValues } from "./pages/auth/AuthPage";
import "./pages/auth/AuthPage.css";
import ClassPage from "./pages/class/ClassPage";
import FillGame from "./pages/games/FillGame";
import ListeningGame from "./pages/games/ListeningGame";
import MatchGame from "./pages/games/MatchGame";
import SentenceGame from "./pages/games/SentenceGame";
import DefinitionGame from "./pages/games/DefinitionGame";
import TimedQuiz from "./pages/games/TimedQuiz";
import Overview from "./pages/home/Overview";
import MaturaPage from "./pages/matura/MaturaPage";
import MaturaTopicPage from "./pages/matura/MaturaTopicPage";
import LessonPage from "./pages/lesson/LessonPage";
import Onboarding from "./pages/onboarding/Onboarding";
import EditProfile from "./pages/profile/EditProfile";
import Profile from "./pages/profile/Profile";
import Rewards from "./pages/rewards/Rewards";
import ReviewPage from "./pages/review/ReviewPage";
import { lessons } from "./data";
import { maturaTopicsById } from "./data/matura";
import { isLessonCompleted } from "./models/user";
import { DEFAULT_THEME, getShopItem } from "./data/shop";
import { ProgressProvider } from "./progress/ProgressProvider";
import { useProgress } from "./hooks/useProgress";
import { readStoredColorMode } from "./theme/colorMode";
import MemoryGame from "./pages/games/MemoryGame";

function App() {
	useUiAudio();
	useScrollToTop();
	const { user, loading, error } = useAuth();
	const [submitting, setSubmitting] = useState(false);
	const navigate = useNavigate();

	async function handleAuthenticate(values: AuthFormValues) {
		setSubmitting(true);
		try {
			if (values.mode === "register") {
				const { firstName, lastName, displayName, avatar } = values;
				await register(
					{ firstName, lastName, displayName, avatar },
					values.email,
					values.password,
				);
			} else {
				await logIn(values.email, values.password);
			}
			navigate("/", { replace: true });
		} finally {
			setSubmitting(false);
		}
	}

	if (loading || error || !user || submitting) {
		return (
			<main className="auth-layout">
				{loading ? (
					<p role="status">Nalaganje…</p>
				) : error ? (
					<p className="auth-error" role="alert">
						{error}
					</p>
				) : (
					<AuthPage
						submitting={submitting}
						onSubmit={handleAuthenticate}
					/>
				)}
			</main>
		);
	}

	return (
		<ProgressProvider user={user}>
			<AuthenticatedRoutes authUser={user} />
		</ProgressProvider>
	);
}

function AuthenticatedRoutes({ authUser }: { authUser: AuthUser }) {
	const navigate = useNavigate();
	const { user } = useProgress();

	if (user?.onboarding === "pending") {
		return <Onboarding user={user} />;
	}

	return (
		<Routes>
			<Route element={<AppLayout />}>
				<Route path="/" element={<Overview />} />
				<Route path="/razred" element={<ClassPage />} />
				<Route path="/nagrade" element={<Rewards />} />
				<Route path="/ponovi" element={<ReviewPage />} />
				<Route path="/matura" element={<MaturaPage />} />
				<Route path="/matura/:topicId" element={<MaturaTopicRoute />} />
				<Route
					path="/matura/:topicId/vaje"
					element={<MaturaGameRoute />}
				/>
				<Route
					path="/profil"
					element={
						user && (
							<Profile
								key={user.id}
								user={user}
								onEdit={() => navigate("/profil/uredi")}
							/>
						)
					}
				/>
				<Route
					path="/profil/uredi"
					element={<EditProfile key={authUser.uid} user={authUser} />}
				/>
				<Route path="/lekcija/:lessonId" element={<LessonAccess />}>
					<Route index element={<LessonRoute />} />
					<Route path="igra/:gameId" element={<GameRoute />} />
				</Route>
			</Route>
			<Route path="*" element={<Navigate to="/" replace />} />
		</Routes>
	);
}

// Strani z navigacijo na vrhu
function AppLayout() {
	const { user, loading, error, refresh } = useProgress();
	const [logoutError, setLogoutError] = useState("");
	const activeTheme = user?.activeTheme;
	// Preden se profil naloži, upoštevamo zadnjo izbiro s te naprave
	const colorMode = user?.colorMode ?? readStoredColorMode();
	useColorMode(colorMode);

	// Izbrana tema velja za celo aplikacijo, barve so v styles/themes.css
	useEffect(() => {
		const root = document.documentElement;
		// Neznan id ali id okvirja obravnavamo kot privzeto temo
		const isTheme = getShopItem(activeTheme ?? "")?.type === "theme";
		if (!activeTheme || activeTheme === DEFAULT_THEME || !isTheme) {
			root.removeAttribute("data-theme");
		} else {
			root.dataset.theme = activeTheme;
		}
		// Ob odjavi se vrne privzeta tema
		return () => root.removeAttribute("data-theme");
	}, [activeTheme]);

	async function handleLogOut() {
		try {
			await logOut();
		} catch (error) {
			setLogoutError(getAuthErrorMessage(error));
		}
	}

	return (
		<div className="app-layout">
			<Navbar />

			<div className="app-layout__main">
				<div className="app-layout__content">
					{!user ? (
						<main className="auth-layout">
							<section className="auth-card">
								{loading ? (
									<p role="status">Nalaganje napredka…</p>
								) : (
									<>
										<p className="auth-error" role="alert">
											Podatkov ni bilo mogoče naložiti.
										</p>
										<button
											data-ui-sound
											onClick={() => void refresh()}
										>
											Poskusi znova
										</button>
									</>
								)}
								{logoutError && (
									<p role="alert">{logoutError}</p>
								)}
								<button data-ui-sound onClick={handleLogOut}>
									Odjavi se
								</button>
							</section>
						</main>
					) : (
						<>
							{error && (
								<section>
									<p className="auth-error" role="alert">
										Napredka ni bilo mogoče osvežiti.
										Prikazani so zadnji naloženi podatki.
									</p>
									<button
										data-ui-sound
										onClick={() => void refresh()}
									>
										Poskusi znova
									</button>
								</section>
							)}
							{loading && (
								<p role="status">Osveževanje napredka…</p>
							)}
							<Outlet />
						</>
					)}
				</div>

				<Footer />
				<AchievementToast />
			</div>
		</div>
	);
}

// Lekcijo poiščemo po id-ju iz naslova, neznan id vrne na zemljevid
function LessonRoute() {
	const { lessonId } = useParams();
	const { user } = useProgress();
	const index = lessons.findIndex((lesson) => lesson.id === lessonId);

	if (index === -1) {
		return <Navigate to="/" replace />;
	}

	return (
		<LessonPage
			key={lessonId}
			lesson={lessons[index]}
			number={index + 1}
			progress={user?.lessonProgress[lessons[index].id]}
			record={user?.challengeRecords[lessons[index].id]}
		/>
	);
}

function GameRoute() {
	const { lessonId, gameId } = useParams();
	const { user } = useProgress();
	const lesson = lessons.find((lesson) => lesson.id === lessonId);

	if (!lesson) {
		return <Navigate to="/" replace />;
	}

	// Izziv na čas je bonus, odklene se šele po končani lekciji
	if (gameId === "izziv") {
		return isLessonCompleted(user?.lessonProgress[lesson.id]) ? (
			<TimedQuiz
				key={lesson.id}
				lesson={lesson}
				record={user?.challengeRecords[lesson.id]}
			/>
		) : (
			<Navigate to={`/lekcija/${lesson.id}`} replace />
		);
	}

	if (gameId === "matching") {
		return <MatchGame key={lesson.id} lesson={lesson} />;
	}

	if (gameId === "grammar") {
		return (
			<FillGame
				key={lesson.id}
				source={{ kind: "lesson", lessonId: lesson.id }}
				questions={lesson.content.grammar}
			/>
		);
	}

	if (gameId === "listening") {
		return <ListeningGame key={lesson.id} lesson={lesson} />;
	}

	if (gameId === "sentences") {
		return <SentenceGame key={lesson.id} lesson={lesson} />;
	}

	if (gameId === "definitions") {
		return <DefinitionGame key={lesson.id} lesson={lesson} />;
	}

	if (gameId === "memory") {
		return <MemoryGame key={lesson.id} lesson={lesson} />;
	}

	return <Navigate to={`/lekcija/${lesson.id}`} replace />;
}

// Slovnična tema za maturo, neznan id vrne na seznam tem
function MaturaTopicRoute() {
	const { topicId } = useParams();
	const topic = maturaTopicsById.get(topicId ?? "");
	if (!topic) return <Navigate to="/matura" replace />;
	return <MaturaTopicPage key={topic.id} topic={topic} />;
}

function MaturaGameRoute() {
	const { topicId } = useParams();
	const topic = maturaTopicsById.get(topicId ?? "");
	if (!topic) return <Navigate to="/matura" replace />;
	return (
		<FillGame
			key={topic.id}
			source={{ kind: "matura", topicId: topic.id }}
			questions={topic.practice}
		/>
	);
}

export default App;
