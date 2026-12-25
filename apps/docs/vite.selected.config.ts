import { mergeConfig } from "vite";
import base from "./vite.config";

/** The page scripts/check-glass-selected.mjs measures. `pnpm exec vite build -c vite.selected.config.ts` */
export default mergeConfig(base, {
  base: "./",
  publicDir: false,
  build: { outDir: "dist-selected", chunkSizeWarningLimit: 8000, rollupOptions: { input: "glass-selected.html" } },
});
