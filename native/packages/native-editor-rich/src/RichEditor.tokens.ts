import { Platform, type TextStyle } from "react-native";
import type { Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";
import type { EnrichedTextHtmlStyle, HtmlStyle } from "./engine";

/*
 * The look of a document is docs/editor-content.md, one table for every editor of Virtari. The engine draws the text itself and
 * takes only the values below, so what it cannot be told (the distance between blocks, the line height of a heading, a table) is
 * listed in that file as a difference. scripts/editor-look.mjs measures the rest.
 */
export const RICH = {
  quoteBar: 3,
  bullet: 6,
  checkbox: 16,
  /** The column a bullet, a number or a checkbox stands in. */
  marker: 24,
  /** Lines a field shows when empty. */
  minRows: 3,
  /** Widest an inserted image is drawn. */
  imageWidth: 480,
  imageRatio: 16 / 9,
  /** Milliseconds without typing before `onChangeHtml` fires. */
  htmlDelay: 400,
  /** Milliseconds a mention search waits for the next key. */
  searchDelay: 150,
  selectionAlpha: 0.3,
  /** An editor at least this wide shows its tools above the text instead of on the keyboard. */
  topBarWidth: 600,
};

/* The engine's web build writes plain CSS, where no family means the browser's serif. This is the family react-native-web gives its own text. */
const WEB_SANS = "-apple-system, BlinkMacSystemFont, \"Segoe UI\", Roboto, Helvetica, Arial, sans-serif";

/** Body text of the document. */
export function richBody(theme: Theme): TextStyle {
  const type = theme.type("base", "normal", "relaxed");
  return { ...type, ...(Platform.OS === "web" && !type.fontFamily ? { fontFamily: WEB_SANS } : null), color: theme.color.text };
}

/** Sizes offered by the font size tool. Null is the body size. */
export function richFontSizes(theme: Theme): Array<{ key: string; size: number | null }> {
  return [
    { key: "sm", size: theme.fontSize.sm },
    { key: "base", size: null },
    { key: "lg", size: theme.fontSize.lg },
    { key: "xl", size: theme.fontSize.xl },
    { key: "2xl", size: theme.fontSize["2xl"] },
  ];
}

/** Every part of the document the engine draws, from the theme. */
export function richHtmlStyle(theme: Theme, indicators: string[] = []): HtmlStyle {
  const { color, fontSize, space } = theme;
  const mention = { color: color.primaryText, backgroundColor: color.primaryBg, textDecorationLine: "none" as const, borderRadius: theme.radius.xs };
  return {
    h1: { fontSize: fontSize["3xl"], bold: true },
    h2: { fontSize: fontSize["2xl"], bold: true },
    h3: { fontSize: fontSize.xl, bold: true },
    h4: { fontSize: fontSize.lg, bold: true },
    h5: { fontSize: fontSize.base, bold: true },
    h6: { fontSize: fontSize.sm, bold: true },
    blockquote: { borderColor: color.borderStrong, borderWidth: RICH.quoteBar, gapWidth: space[3], color: color.textMuted },
    codeblock: { color: color.text, backgroundColor: color.surfaceContainer, borderRadius: theme.radius.editorBlock },
    code: { color: color.text, backgroundColor: color.bgMuted },
    a: { color: color.textLink, textDecorationLine: "underline", pressColor: color.primaryText },
    mention: indicators.length ? Object.fromEntries(indicators.map((indicator) => [indicator, mention])) : mention,
    // Margin, marker and gap add up to the marker column, so the text of a list starts where it does in every editor.
    ol: { gapWidth: space[1.5], marginLeft: space[1], markerFontWeight: theme.fontWeight.normal, markerColor: color.textMuted },
    ul: { bulletColor: color.textMuted, bulletSize: RICH.bullet, marginLeft: (RICH.marker - RICH.bullet) / 2, gapWidth: (RICH.marker - RICH.bullet) / 2 },
    ulCheckbox: { boxSize: RICH.checkbox, gapWidth: RICH.marker - RICH.checkbox, marginLeft: 0, boxColor: color.primarySolid },
  };
}

/** The same for the read-only renderer, which also shows a press. */
export function richTextHtmlStyle(theme: Theme): EnrichedTextHtmlStyle {
  const { color } = theme;
  const base = richHtmlStyle(theme);
  return {
    ...base,
    a: { color: color.textLink, textDecorationLine: "underline", pressColor: color.primaryText },
    mention: { color: color.primaryText, backgroundColor: color.primaryBg, textDecorationLine: "none", borderRadius: theme.radius.xs, pressColor: color.primaryText, pressBackgroundColor: color.primaryBgActive },
  };
}

export const richSelection = (theme: Theme) => withAlpha(theme.color.primarySolid, RICH.selectionAlpha);
