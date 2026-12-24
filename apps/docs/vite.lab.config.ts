import { mergeConfig } from "vite";
import base from "./vite.config";

/** Motion lab: a standalone page of live motion prototypes. `pnpm exec vite build -c vite.lab.config.ts` */
export default mergeConfig(base, {
  // Several people edit components while testing here; reload by hand.
  server: { hmr: false },
  build: {
    outDir: "dist-lab",
    assetsInlineLimit: 100_000_000,
    cssCodeSplit: false,
    rollupOptions: { input: "motion-lab.html", output: { codeSplitting: false } },
  },
});
