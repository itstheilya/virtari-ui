import { mergeConfig } from "vite";
import base from "./vite.config";

/** Motion lab: a standalone page of live motion prototypes. `pnpm exec vite build -c vite.lab.config.ts` */
export default mergeConfig(base, {
  // Several people edit components while testing here; reload by hand.
  server: { hmr: false },
  base: "./",
  publicDir: false,
  build: {
    outDir: "dist-lab",
    cssCodeSplit: false,
    chunkSizeWarningLimit: 8000,
    rollupOptions: {
      input: "motion-lab.html",
      output: { codeSplitting: { groups: [{ name: "flags", test: /react-flag\/src\/generated/ }] } },
    },
  },
});
