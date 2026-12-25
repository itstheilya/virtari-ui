import type { ReactNode } from "react";
import { Text as RNText, type TextStyle } from "react-native";
import type { Theme } from "@virtari-packages/native-core";
import { highlightColor, textColor } from "./colors";
import { segmentsOf } from "./marks";
import type { EditorDecoration, EditorText } from "./types";

export interface MarkedTextOptions {
  /** Keeps every glyph as wide as plain text, for the web, where the styled text lies over a plain textarea. */
  neutral?: boolean;
  onLinkPress?: (href: string) => void;
  onCommentPress?: (id: string) => void;
  /** Ids of the comment threads to paint. Undefined paints none. */
  comments?: ReadonlySet<string>;
  decorations?: EditorDecoration[];
}

type Style = { -readonly [K in keyof TextStyle]: TextStyle[K] };

/**
 * A text as nested spans. In `neutral` mode bold is drawn as a thicker stroke,
 * italic as a dotted underline, and inline code keeps the body typeface, so
 * the widths match the textarea underneath.
 */
export function markedText(unit: EditorText, theme: Theme, { neutral = false, onLinkPress, onCommentPress, comments, decorations }: MarkedTextOptions = {}): ReactNode {
  const { color } = theme;
  return segmentsOf(unit, decorations).map((segment, index) => {
    const style: Style = {};
    if (segment.bold) Object.assign(style, neutral ? { textShadowColor: color.text, textShadowOffset: { width: 0.55, height: 0 }, textShadowRadius: 0 } : { fontWeight: theme.fontWeight.bold });
    // An italic face has its own widths, so over a textarea it is marked and not slanted.
    if (segment.italic && !neutral) style.fontStyle = "italic";
    const dotted = segment.italic && neutral;
    if (segment.code) Object.assign(style, { backgroundColor: color.bgMuted, color: color.accentText }, neutral ? null : { fontFamily: theme.type("base", "normal", "relaxed", "mono").fontFamily });
    const ink = textColor(theme, segment.color), fill = highlightColor(theme, segment.highlight);
    if (ink) style.color = ink;
    if (fill) style.backgroundColor = fill;
    if (segment.href !== undefined) style.color = color.textLink;
    if (segment.mention !== undefined) Object.assign(style, { color: color.primaryText, backgroundColor: color.primaryBg });
    const noted = segment.comment !== undefined && comments?.has(segment.comment);
    if (noted && !fill) style.backgroundColor = color.warningBg;
    if (segment.found) Object.assign(style, segment.found === "active" ? { backgroundColor: color.primarySolid, color: color.onPrimary } : { backgroundColor: color.accentBg });
    const lines = [segment.href !== undefined || segment.underline || dotted ? "underline" : "", segment.strike ? "line-through" : ""].filter(Boolean).join(" ");
    if (lines) style.textDecorationLine = lines as TextStyle["textDecorationLine"];
    if (dotted && segment.href === undefined && !segment.underline && !segment.strike) style.textDecorationStyle = "dotted";
    if (!Object.keys(style).length) return segment.text;
    const press = segment.href !== undefined && onLinkPress ? () => onLinkPress(segment.href!) : noted && onCommentPress ? () => onCommentPress(segment.comment!) : undefined;
    return <RNText key={index} style={style} onPress={press} accessibilityRole={press ? (segment.href !== undefined ? "link" : "button") : undefined}>{segment.text}</RNText>;
  });
}
