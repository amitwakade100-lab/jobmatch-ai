import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// GitHub Pages serves the site under /jobmatch-ai/ (build with --mode pages).
export default defineConfig(({ mode }) => ({
  plugins: [react()],
  base: mode === "pages" ? "/jobmatch-ai/" : "/",
}));
