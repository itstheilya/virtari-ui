import { createContext } from "react";
import { I18nManager, Platform, type TextStyle } from "react-native";
import type { Theme } from "@virtari-packages/native-core";
import { headingLevel, isListBlock, isUnknownBlock } from "@virtari-packages/native-editor-document";
import type { EditorAlignment, EditorBlock, EditorBlockType, EditorCalloutTone, EditorImageWidth } from "@virtari-packages/native-editor-document";

/*
 * The look of a document is docs/editor-content.md: one table for every editor of Virtari, on the web and here. A number in this
 * file that draws content is a row of that table, so change the two together. scripts/editor-look.mjs measures that they agree.
 */
export const EDITOR = {
  grip: 28,
  gripIcon: 16,
  /** The column a bullet, a number, a checkbox, an arrow or a sign stands in. The text of every kind of list starts after it. */
  marker: 24,
  /** The size of an icon in that column. */
  sign: 18,
  checkbox: 16,
  /** The round mark that chooses a block. */
  pick: 20,
  bullet: 6,
  quoteBar: 3,
  lift: 1.02,
  imageRatio: 16 / 9,
  /** One level of nesting. */
  indent: 24,
  /** A table column is never narrower or wider than this, so a small table does not stretch across a tablet. */
  columnMin: 112,
  /** A width a document sets is kept down to this, where a word still fits. */
  columnLeast: 56,
  columnMax: 240,
  /** A document line stays readable on a wide screen. */
  measure: 720,
  /** The distance from an edge of the scroll view at which a dragged block starts to scroll it, and how far a frame moves. */
  dragEdge: 72,
  dragSpeed: 14,
  /** Room kept between the caret and the keyboard. */
  caretMargin: 24,
  imageWidth: { small: 0.5, wide: 0.75, full: 1 } satisfies Record<EditorImageWidth, number>,
};

/** A heading of the document, for a table of contents. */
export interface EditorHeading { id: string; text: string; level: number }
/** Changes only when a heading does, so a table of contents is not drawn again for every letter typed elsewhere. */
export const HeadingsContext = createContext<readonly EditorHeading[]>([]);

/** "1.4 MB" for a number of bytes, or "" when it is not known. */
export function fileSize(bytes: number | undefined): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes < 0) return "";
  const units = ["B", "KB", "MB", "GB", "TB"];
  let value = bytes, unit = 0;
  while (value >= 1024 && unit < units.length - 1) { value /= 1024; unit++; }
  return `${unit && value < 10 ? value.toFixed(1) : Math.round(value)} ${units[unit]}`;
}

/** Where a row stands in an accordion, a run of toggles of one group, packed into a number so a row that did not move is not drawn again. */
export const FRAME = { head: 1, first: 2, last: 4, base: 8 };

/** Size, weight and line height as the table gives them. The line height is not rounded: a browser does not round it either, and the two must agree. */
function face(theme: Theme, size: "sm" | "base" | "lg" | "xl" | "2xl" | "3xl", weight: "normal" | "medium" | "semibold" | "bold", leading: "tight" | "snug" | "normal" | "relaxed"): TextStyle {
  return { ...theme.type(size, weight, leading), lineHeight: theme.fontSize[size] * theme.leading[leading] };
}

/** Body text of a document. */
export const bodyText = (theme: Theme): TextStyle => face(theme, "base", "normal", "relaxed");
/** Text of a table cell, a caption, a file name: one size down, with the ordinary line height. */
export const smallText = (theme: Theme, weight: "normal" | "medium" | "semibold" = "normal"): TextStyle => face(theme, "sm", weight, "normal");
/** One line of body text, which a marker is centered in. */
export const bodyLine = (theme: Theme): number => theme.fontSize.base * theme.leading.relaxed;

/** Text style of a block. Headings are whole-block weights, so the web's mirrored text keeps the input's metrics. */
export function blockText(theme: Theme, type: EditorBlockType, done = false): TextStyle {
  const { color } = theme;
  switch (type) {
    case "h1": return { ...face(theme, "3xl", "bold", "tight"), color: color.text };
    case "h2": return { ...face(theme, "2xl", "bold", "tight"), color: color.text };
    case "h3": return { ...face(theme, "xl", "bold", "tight"), color: color.text };
    case "h4": return { ...face(theme, "lg", "bold", "snug"), color: color.text };
    case "h5": return { ...face(theme, "base", "bold", "snug"), color: color.text };
    case "h6": return { ...face(theme, "sm", "bold", "snug"), color: color.textMuted };
    case "toggle": return { ...face(theme, "base", "medium", "relaxed"), color: color.text };
    case "quote": return { ...bodyText(theme), color: color.textMuted };
    case "check": return { ...bodyText(theme), color: done ? color.textMuted : color.text, textDecorationLine: done ? "line-through" : "none" };
    default: return { ...bodyText(theme), color: color.text };
  }
}

/** `start` and `end` follow the reading direction; the others are what they say. Undefined leaves the text where the script puts it. */
/** Text picks its side from its own letters, so start and end are spelled out. A right-to-left app swaps the two by itself. */
export function textAlignOf(align: EditorAlignment | undefined, rtl: boolean): TextStyle["textAlign"] {
  if (align === "center" || align === "justify" || align === "left" || align === "right") return align;
  const flipped = rtl !== (Platform.OS !== "web" && I18nManager.isRTL);
  return (align === "end") !== flipped ? "right" : "left";
}

/** Blocks drawn as a box of their own, which stand a little further from their neighbours than text does. */
const BOXED: readonly EditorBlockType[] = ["callout", "code", "table", "image", "video", "embed", "file", "math", "toc", "tabs", "steps", "carousel"];

/** Space above a block: the first rule of the table that fits. */
export function blockSpace(theme: Theme, block: Pick<EditorBlock, "type">, previous: EditorBlockType | undefined): number {
  if (!previous) return 0;
  if (isListBlock(block) && isListBlock({ type: previous })) return theme.space[1];
  // What follows a heading belongs to it.
  if (headingLevel(previous)) return theme.space[2];
  const level = headingLevel(block.type);
  if (level) return level <= 2 ? theme.space[6] : level === 3 ? theme.space[5] : theme.space[4];
  const boxed = (type: EditorBlockType) => BOXED.includes(type) || isUnknownBlock({ type });
  if (boxed(block.type) || boxed(previous)) return theme.space[4];
  return theme.space[3];
}

/** Fill, edge and ink of a callout. The icon carries the meaning too, so it is not color alone. */
export function calloutColors(theme: Theme, tone: EditorCalloutTone = "info"): { fill: string; edge: string; ink: string } {
  const { color } = theme;
  switch (tone) {
    case "success": return { fill: color.successBgSubtle, edge: color.borderSuccess, ink: color.successText };
    case "warning": return { fill: color.warningBgSubtle, edge: color.borderWarning, ink: color.warningText };
    case "danger": return { fill: color.dangerBgSubtle, edge: color.borderDanger, ink: color.dangerText };
    case "neutral": return { fill: color.bgSubtle, edge: color.border, ink: color.textMuted };
    default: return { fill: color.infoBgSubtle, edge: color.borderInfo, ink: color.infoText };
  }
}
