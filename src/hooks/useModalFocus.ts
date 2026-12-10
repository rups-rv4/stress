import { useEffect, useRef, type RefObject } from "react";

const FOCUSABLE =
	'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex]:not([tabindex="-1"])';

// Pogovorno okno za tipkovnico: ob odprtju dobi fokus element z
// data-autofocus (sicer prvi gumb),
// Tab kroži samo znotraj okna, Escape okno zapre (če je onEscape podan),
// po zaprtju se fokus vrne na element, ki je okno odprl.
export function useModalFocus(
	ref: RefObject<HTMLElement | null>,
	open: boolean,
	onEscape?: () => void,
) {
	const escapeRef = useRef(onEscape);
	useEffect(() => {
		escapeRef.current = onEscape;
	});

	useEffect(() => {
		if (!open) return;
		const dialog = ref.current;
		if (!dialog) return;
		const opener =
			document.activeElement instanceof HTMLElement
				? document.activeElement
				: null;
		const first =
			dialog.querySelector<HTMLElement>("[data-autofocus]") ??
			dialog.querySelector<HTMLElement>(FOCUSABLE);
		(first ?? dialog).focus();

		function handleKeyDown(event: KeyboardEvent) {
			if (!dialog) return;
			if (event.key === "Escape") {
				if (escapeRef.current) {
					event.preventDefault();
					escapeRef.current();
				}
				return;
			}
			if (event.key !== "Tab") return;
			const items = [...dialog.querySelectorAll<HTMLElement>(FOCUSABLE)];
			if (items.length === 0) {
				event.preventDefault();
				return;
			}
			const firstItem = items[0];
			const lastItem = items[items.length - 1];
			const active = document.activeElement;
			if (!dialog.contains(active)) {
				event.preventDefault();
				firstItem.focus();
			} else if (event.shiftKey && active === firstItem) {
				event.preventDefault();
				lastItem.focus();
			} else if (!event.shiftKey && active === lastItem) {
				event.preventDefault();
				firstItem.focus();
			}
		}

		document.addEventListener("keydown", handleKeyDown);
		return () => {
			document.removeEventListener("keydown", handleKeyDown);
			if (opener?.isConnected) opener.focus();
		};
	}, [open, ref]);
}
