import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/effect.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  treeshake: true,
  // The renderer stays a file of its own, fetched when the mode is first on.
  splitting: true,
});
