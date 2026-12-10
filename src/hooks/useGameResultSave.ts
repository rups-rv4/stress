import { useCallback, useEffect, useRef, useState } from "react";

interface GameSaveState<Saved> {
	status: "idle" | "saving" | "saved" | "error";
	savedResult: Saved | null;
	error: unknown;
}

// Attempt je rezultat igre, Saved pa to, kar vrne shranjevanje
export function useGameResultSave<Attempt, Saved>(
	initialResult: Attempt,
	initialSaveResult: (attempt: Attempt, attemptId: string) => Promise<Saved>,
) {
	const [attemptResult] = useState(() => structuredClone(initialResult));
	const [saveAttempt] = useState(() => initialSaveResult);
	const [attemptId] = useState(() => crypto.randomUUID());
	const [state, setState] = useState<GameSaveState<Saved>>({
		status: "idle",
		savedResult: null,
		error: null,
	});
	const isMounted = useRef(true);
	const isSaved = useRef(false);
	const pendingSave = useRef<Promise<void> | null>(null);

	useEffect(() => {
		isMounted.current = true;
		return () => {
			isMounted.current = false;
		};
	}, []);

	const save = useCallback((): Promise<void> => {
		if (!isMounted.current || isSaved.current) return Promise.resolve();
		if (pendingSave.current) return pendingSave.current;

		pendingSave.current = Promise.resolve()
			.then(() => saveAttempt(attemptResult, attemptId))
			.then(
				(savedResult) => {
					isSaved.current = true;
					if (isMounted.current) {
						setState({ status: "saved", savedResult, error: null });
					}
				},
				(error: unknown) => {
					if (isMounted.current) {
						setState({ status: "error", savedResult: null, error });
					}
				},
			)
			.finally(() => {
				pendingSave.current = null;
			});
		setState({ status: "saving", savedResult: null, error: null });
		return pendingSave.current;
	}, [attemptResult, attemptId, saveAttempt]);

	return { ...state, attemptResult, save, retry: save };
}
