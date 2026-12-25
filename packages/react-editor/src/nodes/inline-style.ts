/*
 * The inline styles a document may take from HTML: text color, highlight, font
 * family, font size and case, each checked. Read by the HTML import and by the
 * nodes that read their own element.
 */
import type { TextFormatType } from "lexical";
import {
  highlightColorKey,
  highlightColorValue,
  textColorKey,
  textColorValue,
  toHexColor,
} from "./colors";

const COLOR =
  /^(#[0-9a-f]{3,8}|(rgb|hsl|oklch|oklab|lab|lch)a?\([\d\s.,%/a-z-]+\)|[a-z]+|var\(--[\w-]+(,\s*#[0-9a-f]{3,8})?\))$/i;
const FONT_SIZE =
  /^(\d*\.?\d+(px|pt|em|rem|%)|var\(--[\w-]+\)|(xx?-)?(small|large)|medium|smaller|larger)$/i;
const FONT_FAMILY = /^(var\(--[\w-]+\)|[\w\s,'"-]+)$/;
// A color that is the page's own ink or paper would vanish in the other theme.
const NO_COLOR =
  /^(inherit|initial|unset|revert|transparent|currentcolor|black|white|windowtext|#000(000)?|#fff(fff)?|rgba?\(0,0,0(,1)?\)|rgba?\(255,255,255(,1)?\)|rgba\(\d+,\d+,\d+,0\))$/i;

/** A value that is one of the allowed kinds and cannot load or run anything. */
function safeValue(value: string | undefined, allowed: RegExp): string | null {
  const next = (value ?? "").trim();

  if (!next || next.length > 160 || !allowed.test(next)) return null;
  if (/url\s*\(|expression|image|\\|javascript:/i.test(next)) return null;
  return next;
}

export function safeColor(value: string | undefined): string | null {
  const next = safeValue(value, COLOR);

  return next && !NO_COLOR.test(next.replace(/\s+/g, "")) ? next : null;
}

export interface EditorInlineStyle {
  color?: string;
  "background-color"?: string;
  "font-family"?: string;
  "font-size"?: string;
}

/**
 * The inline styles an element may bring into a document: text color,
 * highlight, font family and font size, each checked. Nothing else is read.
 */
export function readInlineStyle(element: HTMLElement): EditorInlineStyle {
  const { style } = element;
  const out: EditorInlineStyle = {};
  const isMark = element.nodeName === "MARK";
  const key = element.getAttribute("data-color");
  const color = isMark
    ? null
    : (textColorValue(key) ??
      safeColor(style.color) ??
      (element.nodeName === "FONT"
        ? safeColor(element.getAttribute("color") ?? undefined)
        : null));
  const fill =
    (isMark ? highlightColorValue(key) : null) ??
    highlightColorValue(element.getAttribute("data-highlight")) ??
    safeColor(style.backgroundColor);
  const family = safeValue(style.fontFamily, FONT_FAMILY);
  const size = safeValue(style.fontSize, FONT_SIZE);

  if (color) {
    const known = textColorKey(color);

    out.color = known ? (textColorValue(known) ?? color) : toHexColor(color);
  }
  if (fill) {
    const known = highlightColorKey(fill);

    out["background-color"] = known
      ? (highlightColorValue(known) ?? fill)
      : toHexColor(fill);
  }
  if (family) out["font-family"] = family;
  if (size) out["font-size"] = size;
  return out;
}

export function readTextTransform(element: HTMLElement): TextFormatType | null {
  const value = element.style.textTransform;

  return value === "uppercase" || value === "lowercase" || value === "capitalize"
    ? value
    : null;
}

const STYLE_ORDER = ["color", "background-color", "font-family", "font-size"];

export function parseStyle(style: string): Map<string, string> {
  const out = new Map<string, string>();

  for (const part of style.split(";")) {
    const at = part.indexOf(":");

    if (at > 0) out.set(part.slice(0, at).trim(), part.slice(at + 1).trim());
  }
  return out;
}

export function mergeStyle(current: string, added: EditorInlineStyle): string {
  const style = parseStyle(current);

  for (const [name, value] of Object.entries(added)) {
    // The nearest element decides, so a style already set stays.
    if (!style.has(name)) style.set(name, value);
  }
  // One order, so the same styles are the same string however they were nested.
  const order = (name: string) => {
    const at = STYLE_ORDER.indexOf(name);

    return at < 0 ? STYLE_ORDER.length : at;
  };

  return [...style]
    .sort(([a], [b]) => order(a) - order(b))
    .map(([name, value]) => `${name}: ${value};`)
    .join(" ");
}

