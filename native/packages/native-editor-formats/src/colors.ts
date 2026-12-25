/* Color keys in a web document. A key is stored as the token it stands for, so the web page follows its theme; a custom color is a hex value. */
import type { EditorColorKey } from "@virtari-packages/native-editor-document";
import { COLOR_KEYS, readColor, toHTML } from "./native";

/** The same strings as `packages/react-editor/src/nodes/colors.ts`. */
const INK: Record<EditorColorKey, string> = {
  gray: "var(--vds-color-text-muted)", red: "var(--vds-color-danger-text)", yellow: "var(--vds-color-warning-text)", green: "var(--vds-color-success-text)",
  blue: "var(--vds-color-info-text)", accent: "var(--vds-color-accent-text)", primary: "var(--vds-color-primary-text)",
};
const FILL: Record<EditorColorKey, string> = {
  gray: "var(--vds-color-bg-muted)", red: "var(--vds-color-danger-bg-hover)", yellow: "var(--vds-color-warning-bg-hover)", green: "var(--vds-color-success-bg-hover)",
  blue: "var(--vds-color-info-bg-hover)", accent: "var(--vds-color-accent-bg-hover)", primary: "var(--vds-color-primary-bg-hover)",
};
const isKey = (value: string): value is EditorColorKey => (COLOR_KEYS as readonly string[]).includes(value);

let exported: { ink: Map<string, EditorColorKey>; fill: Map<string, EditorColorKey> } | undefined;
/** The hex value the native exporter writes for each key, read from its own output so the two cannot drift apart. */
function exportedKeys() {
  if (exported) return exported;
  exported = { ink: new Map(), fill: new Map() };
  for (const key of COLOR_KEYS) {
    const html = toHTML({ version: 1, blocks: [{ id: "c", type: "paragraph", text: "ab", marks: [{ type: "color", color: key, start: 0, end: 1 }, { type: "highlight", color: key, start: 1, end: 2 }] }] });
    const ink = /[" ;]color:\s*(#[0-9a-f]{6})/i.exec(html)?.[1], fill = /background-color:\s*(#[0-9a-f]{6})/i.exec(html)?.[1];
    if (ink) exported.ink.set(ink.toLowerCase(), key);
    if (fill) exported.fill.set(fill.toLowerCase(), key);
  }
  return exported;
}

function keyOf(value: string, table: Record<EditorColorKey, string>, hex: Map<string, EditorColorKey>): string | undefined {
  const compact = value.replace(/\s+/g, "").toLowerCase();
  // The stored token may carry a fallback: `var(--token, #hex)`.
  const token = /^var\((--[\w-]+)/.exec(compact)?.[1];
  if (token) return COLOR_KEYS.find((key) => table[key] === `var(${token})` || table[key] === `var(${token}-hover)`);
  return hex.get(compact) ?? readColor(value);
}

/** A stored CSS color as a key or `#rrggbb`. Undefined when it is neither, or would vanish in one of the themes. */
export const inkKey = (value: string) => keyOf(value, INK, exportedKeys().ink);
export const fillKey = (value: string) => keyOf(value, FILL, exportedKeys().fill);

/** What a key or hex value is stored as. Undefined for anything else: a color never carries other CSS into a document. */
const cssOf = (color: string | undefined, table: Record<EditorColorKey, string>): string | undefined => {
  if (!color) return undefined;
  if (isKey(color)) return table[color];
  const hex = readColor(color);
  return hex && !isKey(hex) ? hex : hex ? table[hex as EditorColorKey] : undefined;
};
export const inkCss = (color: string | undefined) => cssOf(color, INK);
export const fillCss = (color: string | undefined) => cssOf(color, FILL);
