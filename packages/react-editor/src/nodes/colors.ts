/*
 * Color keys. A document stores a key and the theme decides what it looks
 * like, so it reads in light and dark. In Lexical JSON a key is the token it
 * stands for in the text node's `style`:
 *   text       `color: var(--vds-color-danger-text)`            red
 *   highlight  `background-color: var(--vds-color-danger-bg-hover)`  red
 * A custom color is `#rrggbb` in the same place. The native editor writes
 * these exact strings.
 */
export type EditorColorKey =
  | "gray"
  | "red"
  | "yellow"
  | "green"
  | "blue"
  | "accent"
  | "primary";

export const EDITOR_COLOR_KEYS: readonly EditorColorKey[] = [
  "gray",
  "red",
  "yellow",
  "green",
  "blue",
  "accent",
  "primary",
];

export const EDITOR_TEXT_COLOR_VALUES: Record<EditorColorKey, string> = {
  gray: "var(--vds-color-text-muted)",
  red: "var(--vds-color-danger-text)",
  yellow: "var(--vds-color-warning-text)",
  green: "var(--vds-color-success-text)",
  blue: "var(--vds-color-info-text)",
  accent: "var(--vds-color-accent-text)",
  primary: "var(--vds-color-primary-text)",
};

export const EDITOR_HIGHLIGHT_COLOR_VALUES: Record<EditorColorKey, string> = {
  gray: "var(--vds-color-bg-muted)",
  red: "var(--vds-color-danger-bg-hover)",
  yellow: "var(--vds-color-warning-bg-hover)",
  green: "var(--vds-color-success-bg-hover)",
  blue: "var(--vds-color-info-bg-hover)",
  accent: "var(--vds-color-accent-bg-hover)",
  primary: "var(--vds-color-primary-bg-hover)",
};

/* What a key is written as in HTML for programs that do not know the keys: the same values the native editor writes. */
const EXPORT_TEXT: Record<EditorColorKey, string> = {
  gray: "#6b7280",
  red: "#dc2626",
  yellow: "#b45309",
  green: "#15803d",
  blue: "#2563eb",
  accent: "#7c3aed",
  primary: "#4f46e5",
};
const EXPORT_HIGHLIGHT: Record<EditorColorKey, string> = {
  gray: "#e5e7eb",
  red: "#fecaca",
  yellow: "#fef08a",
  green: "#bbf7d0",
  blue: "#bfdbfe",
  accent: "#ddd6fe",
  primary: "#c7d2fe",
};

const isKey = (value: string): value is EditorColorKey =>
  (EDITOR_COLOR_KEYS as readonly string[]).includes(value);

const compact = (value: string) => value.replace(/\s+/g, "").toLowerCase();
const pair = (value: string) =>
  Math.max(0, Math.min(255, Number(value))).toString(16).padStart(2, "0");

/** `rgb(220, 38, 38)`, which is how a browser hands back `#dc2626`, as hex. Anything else is returned as it is. */
export function toHexColor(value: string): string {
  const rgb = /^rgb\((\d+),(\d+),(\d+)\)$/.exec(compact(value));

  return rgb ? `#${pair(rgb[1]!)}${pair(rgb[2]!)}${pair(rgb[3]!)}` : value;
}

function keyOf(
  value: string,
  table: Record<EditorColorKey, string>,
  fallback: Record<EditorColorKey, string>,
): EditorColorKey | null {
  const wanted = toHexColor(compact(value));
  // The stored token may carry a fallback: `var(--token, #hex)`.
  const token = /^var\((--[\w-]+)/.exec(wanted)?.[1];

  for (const key of EDITOR_COLOR_KEYS) {
    if (token ? table[key] === `var(${token})` : fallback[key] === wanted) {
      return key;
    }
  }
  // The `-bg` step of a highlight is the same key as `-bg-hover`.
  if (token && table === EDITOR_HIGHLIGHT_COLOR_VALUES) {
    for (const key of EDITOR_COLOR_KEYS) {
      if (table[key] === `var(${token}-hover)`) return key;
    }
  }
  return null;
}

/** The key a stored CSS color stands for, or null for a custom color. */
export const textColorKey = (value: string) =>
  keyOf(value, EDITOR_TEXT_COLOR_VALUES, EXPORT_TEXT);
export const highlightColorKey = (value: string) =>
  keyOf(value, EDITOR_HIGHLIGHT_COLOR_VALUES, EXPORT_HIGHLIGHT);

/** The CSS a `data-color` key is stored as, or null when it is not a key. */
export const textColorValue = (key: string | null | undefined) =>
  key && isKey(key) ? EDITOR_TEXT_COLOR_VALUES[key] : null;
export const highlightColorValue = (key: string | null | undefined) =>
  key && isKey(key) ? EDITOR_HIGHLIGHT_COLOR_VALUES[key] : null;

export const exportTextColor = (key: EditorColorKey) => EXPORT_TEXT[key];
export const exportHighlightColor = (key: EditorColorKey) =>
  EXPORT_HIGHLIGHT[key];
