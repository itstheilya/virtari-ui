/* Colors of text and highlights as a document stores them: a key, or a hex value. What a key looks like is the theme's business, in native-editor. */
import type { EditorColorKey } from "./types";

export const COLOR_KEYS: readonly EditorColorKey[] = ["gray", "red", "yellow", "green", "blue", "accent", "primary"];
const isKey = (value: string): value is EditorColorKey => (COLOR_KEYS as readonly string[]).includes(value);

/** What a key is written as in HTML for programs that do not know the keys. The editor itself reads the key back. */
export const EXPORT_COLORS: Record<EditorColorKey, string> = {
  gray: "#6b7280", red: "#dc2626", yellow: "#b45309", green: "#15803d", blue: "#2563eb", accent: "#7c3aed", primary: "#4f46e5",
};
export const EXPORT_HIGHLIGHTS: Record<EditorColorKey, string> = {
  gray: "#e5e7eb", red: "#fecaca", yellow: "#fef08a", green: "#bbf7d0", blue: "#bfdbfe", accent: "#ddd6fe", primary: "#c7d2fe",
};

const NAMED: Record<string, EditorColorKey> = { grey: "gray", purple: "accent", violet: "accent", orange: "yellow" };
const hex = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");

/** A color from a document or from CSS as a key or `#rrggbb`. Undefined when it is not a color, or is plain black or white, which would vanish in one of the themes. */
export function readColor(value: string | undefined | null): string | undefined {
  const raw = (value ?? "").trim().toLowerCase();
  if (!raw) return undefined;
  if (isKey(raw)) return raw;
  if (NAMED[raw]) return NAMED[raw];
  let out: string | undefined;
  const short = /^#([0-9a-f])([0-9a-f])([0-9a-f])$/.exec(raw), rgb = /^rgba?\(\s*(\d+)[\s,]+(\d+)[\s,]+(\d+)/.exec(raw);
  if (/^#[0-9a-f]{6}$/.test(raw)) out = raw;
  else if (/^#[0-9a-f]{8}$/.test(raw)) out = raw.slice(0, 7);
  else if (short) out = `#${short[1]}${short[1]}${short[2]}${short[2]}${short[3]}${short[3]}`;
  else if (rgb) out = `#${hex(Number(rgb[1]))}${hex(Number(rgb[2]))}${hex(Number(rgb[3]))}`;
  return out === "#000000" || out === "#ffffff" ? undefined : out;
}
