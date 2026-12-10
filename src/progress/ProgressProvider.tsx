import {
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
} from "react";
import type { User as AuthUser } from "firebase/auth";
import { loadUser } from "../auth/auth";
import { db } from "../firebase";
import {
	getEarnedAchievementIds,
	getNewAchievements,
	type Achievement,
} from "../game/achievements";
import type { GameResult } from "../models/game";
import type { User } from "../models/user";
import { saveTimedQuiz } from "../services/challenge";
import { saveFinishedGame } from "../services/progress";
import { ProgressContext } from "../hooks/useProgress";

interface ProgressProviderProps {
	user: AuthUser;
	children: ReactNode;
}

export function ProgressProvider({ user, children }: ProgressProviderProps) {
	return (
		<AccountProgressProvider key={user.uid} user={user}>
			{children}
		</AccountProgressProvider>
	);
}

function AccountProgressProvider({
	user: authUser,
	children,
}: ProgressProviderProps) {
	const [state, setState] = useState<{
		user: User | null;
		loading: boolean;
		error: unknown;
	}>({ user: null, loading: true, error: null });
	const isMounted = useRef(true);
	const refreshVersion = useRef(0);
	const earnedAchievements = useRef<Set<string> | null>(null);
	const [newAchievements, setNewAchievements] = useState<Achievement[]>([]);

	const refresh = useCallback(async () => {
		if (!isMounted.current) return;
		const currentVersion = ++refreshVersion.current;
		setState((previous) => ({ ...previous, loading: true, error: null }));
		try {
			const loadedUser = await loadUser(authUser);
			if (
				isMounted.current &&
				currentVersion === refreshVersion.current
			) {
				const previous = earnedAchievements.current;
				if (previous) {
					const gained = getNewAchievements(previous, loadedUser);
					if (gained.length > 0) {
						setNewAchievements((queue) => [...queue, ...gained]);
					}
				}
				earnedAchievements.current =
					getEarnedAchievementIds(loadedUser);
				setState({ user: loadedUser, loading: false, error: null });
			}
		} catch (error) {
			if (
				isMounted.current &&
				currentVersion === refreshVersion.current
			) {
				setState((previous) => ({
					...previous,
					loading: false,
					error,
				}));
			}
		}
	}, [authUser]);

	useEffect(() => {
		isMounted.current = true;
		void refresh();
		return () => {
			isMounted.current = false;
		};
	}, [refresh]);

	const saveGame = useCallback(
		async (
			lessonId: string,
			result: GameResult,
			attemptId: string = crypto.randomUUID(),
		) => {
			if (!isMounted.current) {
				throw new Error("This account session has ended.");
			}
			const savedResult = await saveFinishedGame(
				db,
				authUser.uid,
				lessonId,
				result,
				attemptId,
			);
			if (isMounted.current) await refresh();
			return savedResult;
		},
		[authUser.uid, refresh],
	);

	const saveChallenge = useCallback(
		async (lessonId: string, result: GameResult, attemptId: string) => {
			if (!isMounted.current) {
				throw new Error("This account session has ended.");
			}
			const savedResult = await saveTimedQuiz(
				db,
				authUser.uid,
				lessonId,
				result,
				attemptId,
			);
			if (isMounted.current) await refresh();
			return savedResult;
		},
		[authUser.uid, refresh],
	);

	const dismissAchievement = useCallback(() => {
		setNewAchievements((queue) => queue.slice(1));
	}, []);

	const value = useMemo(
		() => ({
			...state,
			refresh,
			saveGame,
			saveChallenge,
			newAchievements,
			dismissAchievement,
		}),
		[
			state,
			refresh,
			saveGame,
			saveChallenge,
			newAchievements,
			dismissAchievement,
		],
	);
	return <ProgressContext value={value}>{children}</ProgressContext>;
}
