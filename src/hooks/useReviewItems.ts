import { useEffect, useState } from "react";
import type { ReviewItem } from "../game/review";
import { loadReviewItems } from "../services/review";

export function useReviewItems(uid: string | undefined) {
	const [items, setItems] = useState<ReviewItem[] | null>(null);
	const [error, setError] = useState(false);

	useEffect(() => {
		let active = true;
		if (!uid) return;
		loadReviewItems(uid)
			.then((loaded) => {
				if (active) setItems(loaded);
			})
			.catch(() => {
				if (active) setError(true);
			});
		return () => {
			active = false;
		};
	}, [uid]);

	return { items, setItems, error };
}
