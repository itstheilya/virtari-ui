import { createTheme, type Theme } from "@virtari-packages/native-core";

/*
 * The engine writes a color into the document as a fixed value, so a color
 * picked in light mode would stay dark ink on a dark canvas. The editor
 * therefore offers only theme roles, stores each one as the value the standard
 * light theme has for it, and swaps that value for the current theme's when a
 * document is shown. A color that is not one of these roles is left as written.
 */

export type RichColorKey = "primary" | "success" | "warning" | "danger" | "info" | "accent" | "muted";
export type RichHighlightKey = Exclude<RichColorKey, "muted">;

type Role = keyof Theme["color"];
const TEXT: Record<RichColorKey, Role> = {
  primary: "primaryText", success: "successText", warning: "warningText", danger: "dangerText", info: "infoText", accent: "accentText", muted: "textMuted",
};
const HIGHLIGHT: Record<RichHighlightKey, Role> = {
  primary: "primaryBg", success: "successBg", warning: "warningBg", danger: "dangerBg", info: "infoBg", accent: "accentBg",
};
const SCHEMES = ["light", "dark", "dark-oled"] as const;

/** `#rrggbb` or `#rrggbbaa` in lower case, or null when the value is not a plain color. */
export function normalizeColor(value: string): string | null {
  const text = value.trim().toLowerCase();
  const hex = /^#([0-9a-f]{3,8})$/.exec(text)?.[1];
  if (hex) {
    if (hex.length === 3 || hex.length === 4) return `#${[...hex].map((c) => c + c).join("")}`.replace(/^(#.{6})ff$/, "$1");
    return hex.length === 6 || hex.length === 8 ? `#${hex}`.replace(/^(#.{6})ff$/, "$1") : null;
  }
  const rgb = /^rgba?\(\s*([\d.]+)[\s,]+([\d.]+)[\s,]+([\d.]+)(?:[\s,/]+([\d.]+%?))?\s*\)$/.exec(text);
  if (!rgb) return null;
  const part = (n: number) => Math.max(0, Math.min(255, Math.round(n))).toString(16).padStart(2, "0");
  const alpha = rgb[4] === undefined ? 1 : rgb[4].endsWith("%") ? parseFloat(rgb[4]) / 100 : parseFloat(rgb[4]);
  return `#${part(Number(rgb[1]))}${part(Number(rgb[2]))}${part(Number(rgb[3]))}${alpha >= 1 ? "" : part(alpha * 255)}`;
}

export interface RichSwatch<Key extends string = string> {
  key: Key;
  /** What the current theme draws. */
  value: string;
  /** What the document holds. */
  stored: string;
}

const swatches = <Key extends string>(theme: Theme, roles: Record<Key, Role>): RichSwatch<Key>[] => {
  const light = createTheme({ scheme: "light" });
  return (Object.keys(roles) as Key[]).map((key) => ({ key, value: String(theme.color[roles[key]]), stored: normalizeColor(String(light.color[roles[key]])) ?? String(light.color[roles[key]]) }));
};
/** The text colors the editor offers. */
export const textSwatches = (theme: Theme) => swatches(theme, TEXT);
/** The highlight colors the editor offers. */
export const highlightSwatches = (theme: Theme) => swatches(theme, HIGHLIGHT);

type Table = Map<string, string>;
function tables(theme: Theme, direction: "show" | "store"): { color: Table; background: Table } {
  const build = <Key extends string>(roles: Record<Key, Role>) => {
    const table: Table = new Map();
    for (const swatch of swatches(theme, roles)) {
      const shown = normalizeColor(swatch.value) ?? swatch.value;
      const target = direction === "show" ? swatch.value : swatch.stored;
      // Every form a role is known in leads to the same place, so a document saved by an older build that stored the dark value still follows the theme.
      const known = [swatch.stored, shown, ...SCHEMES.map((scheme) => normalizeColor(String(createTheme({ scheme }).color[roles[swatch.key]])))];
      for (const value of known) if (value && !table.has(value)) table.set(value, target);
    }
    return table;
  };
  return { color: build(TEXT), background: build(HIGHLIGHT) };
}

function mapColors(html: string, theme: Theme, direction: "show" | "store"): string {
  if (!/style\s*=/i.test(html)) return html;
  const { color, background } = tables(theme, direction);
  return html.replace(/(\sstyle\s*=\s*)(["'])([\s\S]*?)\2/gi, (_whole, head: string, quote: string, style: string) => {
    const mapped = style.replace(/(^|;)(\s*)(background-color|color)(\s*:\s*)([^;]+)/gi, (part, lead: string, space: string, property: string, colon: string, value: string) => {
      const found = (property.toLowerCase() === "color" ? color : background).get(normalizeColor(value.replace(/&quot;|&#39;/g, "")) ?? "");
      return found ? `${lead}${space}${property}${colon}${found}` : part;
    });
    return `${head}${quote}${mapped}${quote}`;
  });
}

/** Turns stored role colors into the current theme's, before the engine draws a document. */
export const colorsForTheme = (html: string, theme: Theme) => mapColors(html, theme, "show");
/** Turns the current theme's role colors back into the stored ones, before a document leaves the editor. */
export const colorsForStorage = (html: string, theme: Theme) => mapColors(html, theme, "store");

/** The swatch a color reported by the engine belongs to. */
export function swatchOf<Key extends string>(list: RichSwatch<Key>[], value: string | undefined): RichSwatch<Key> | undefined {
  const color = value ? normalizeColor(value) : null;
  return color ? list.find((swatch) => normalizeColor(swatch.value) === color || swatch.stored === color) : undefined;
}
