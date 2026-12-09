import { useCallback, useState } from "react";
import type { GameMistake } from "../models/mistake";

// Zbira napake v eni igri. Za vsako nalogo si zapomni samo prvo napako.
export function useMistakes() {
	const [mistakes, setMistakes] = useState<GameMistake[]>([]);

	const addMistake = useCallback((mistake: GameMistake) => {
		setMistakes((list) =>
			list.some((item) => item.id === mistake.id)
				? list
				: [...list, mistake],
		);
	}, []);

	return { mistakes, addMistake };
}
