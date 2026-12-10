import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { BrowserRouter } from "react-router";
import App from "./App.tsx";
import { applyColorMode, readStoredColorMode } from "./theme/colorMode";
import "./styles/theme.css";
import "./styles/themes.css";
import "./styles/frames.css";

// Pred prvim izrisom uporabi zadnjo izbiro svetlega/temnega videza.
applyColorMode(readStoredColorMode());

createRoot(document.getElementById("root")!).render(
	<StrictMode>
		<BrowserRouter>
			<App />
		</BrowserRouter>
	</StrictMode>,
);
