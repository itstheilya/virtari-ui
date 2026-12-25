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
      // The second page is for scripts/check-glass-selected.mjs.
      input: ["motion-lab.html", "glass-selected.html"],
      // Few files: what the first view needs, the country flags, and everything else.
      output: {
        codeSplitting: {
          groups: [
            { name: "flags", test: /react-flag\/src\/generated/, priority: 3 },
            { name: "lab", tags: ["$initial"], priority: 2 },
            // The glass draws the first screen: it must not wait for every component.
            { name: "glass", test: /surface-(liquid|crystal)-glass/, priority: 4 },
            { name: "phone", test: /libphonenumber|react-phone-input/, priority: 3 },
            { name: "docs", priority: 1 },
          ],
        },
      },
    },
  },
});
