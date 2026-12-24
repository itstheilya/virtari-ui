import fs from "node:fs";
import path from "node:path";
import ts from "typescript";
import * as native from "../src/engine";

// Compiled from the source, because the web package is not a dependency and lives outside this workspace.
const source = fs.readFileSync(path.resolve(__dirname, "../../../../packages/color-engine/src/index.ts"), "utf8");
const web = {} as typeof native;
new Function("exports", ts.transpileModule(source, { compilerOptions: { module: ts.ModuleKind.CommonJS, target: ts.ScriptTarget.ES2022 } }).outputText)(web);

const SEEDS = ["#3665E4", "#7C3AED", "#E11D48", "#F59E0B", "#FACC15", "#10B981", "#00FF00", "#0000FF", "#111111", "#FFFFFF", "#888888", "#abc"];

test.each(SEEDS)("%s gives the same scales, accents and neutral as the web engine", (seed) => {
  for (const scheme of ["light", "dark"] as const) {
    for (const role of ["primary", "accent"] as const) {
      expect(native.generateColorScale(seed, scheme, role)).toEqual(web.generateColorScale(seed, scheme, role));
    }
  }
  expect(native.suggestAccents(seed)).toEqual(web.suggestAccents(seed));
  expect(native.recommendNeutralPalette(seed, "#E85D04")).toEqual(web.recommendNeutralPalette(seed, "#E85D04"));
  expect(native.chooseForeground(seed)).toEqual(web.chooseForeground(seed));
});

test("neutral scales and whole themes match", () => {
  for (const preset of web.NEUTRAL_PALETTE_PRESETS) {
    expect(native.generateNeutralScale("dark", { ...preset, oled: true })).toEqual(web.generateNeutralScale("dark", { ...preset, oled: true }));
  }
  const options = { primary: "#7C3AED", accentStrategy: "triadic", name: "Acme" } as const;
  expect(native.generateVirtariTheme(options).themes).toEqual(web.generateVirtariTheme(options).themes);
});
