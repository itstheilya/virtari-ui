import { pickFor, type ColorScheme, type Material, type Neutral } from "@virtari-packages/native-tokens";

/*
 * The opacities passed here are floors, calculated so text keeps 4.5:1 over any
 * backdrop: 82% for muted text, 66% for primary text alone. The web gets by with
 * less on content, because it filters the tone of the backdrop, which no native
 * blur can. test/glass.test.ts holds them.
 */
export const alpha = (hex: string, a: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${a})`;
};

/** A translucent material over `base`, which stays as its opaque stand-in. `plain` returns the stand-in with a border. */
export function seeThrough(scheme: ColorScheme, n: Neutral, plain: boolean, kind: "glass" | "liquid", opacity: number, base: Material, cast: string): Material {
  if (plain) return { ...base, border: n[6], solidBorder: n[6] };
  const dark = scheme !== "light", pick = pickFor(scheme);
  return {
    kind,
    fill: alpha(pick(n[1], n[2]), opacity),
    solid: base.fill,
    border: kind === "liquid" ? (dark ? "rgba(255, 255, 255, 0.14)" : "rgba(255, 255, 255, 0.5)") : n.a3,
    solidBorder: n[6],
    rim: `inset 0px 1px 0px 0px rgba(255, 255, 255, ${pick(kind === "liquid" ? "0.9" : "0.7", kind === "liquid" ? "0.3" : "0.1")})`,
    shadow: cast,
  };
}
