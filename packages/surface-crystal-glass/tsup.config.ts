import { defineConfig } from "tsup";

export default defineConfig({
  entry: ["src/effect.ts"],
  format: ["esm", "cjs"],
  dts: true,
  clean: true,
  treeshake: true,
});
