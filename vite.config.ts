import react from "@vitejs/plugin-react";
import { defineConfig } from "vite";

// https://vite.dev/config/
export default defineConfig({
	plugins: [react()],
	build: {
		rolldownOptions: {
			output: {
				codeSplitting: {
					groups: [
						{
							name: "firestore",
							test: /node_modules[\\/]@firebase[\\/]firestore[\\/]/,
						},
						{
							name: "firebase",
							test: /node_modules[\\/](@firebase|firebase)[\\/]/,
						},
						{
							name: "react",
							test: /node_modules[\\/](react|react-dom|react-router|scheduler)[\\/]/,
						},
					],
				},
			},
		},
	},
});
