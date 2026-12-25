import type { ReactNode } from "react";
import { Platform, Text as RNText, type TextStyle } from "react-native";
import type { Theme } from "@virtari-packages/native-core";
import { highlightColor, textColor } from "./colors";
import { segmentsOf } from "@virtari-packages/native-editor-document";
import type { EditorDecoration, EditorText } from "@virtari-packages/native-editor-document";

export interface MarkedTextOptions {
  /** Keeps every glyph as wide as plain text, for the web, where the styled text lies over a plain textarea. */
  neutral?: boolean;
  onLinkPress?: (href: string) => void;
  onCommentPress?: (id: string) => void;
  /** Ids of the comment threads to paint. Undefined paints none. */
  comments?: ReadonlySet<string>;
  decorations?: EditorDecoration[];
  /** The text is the content of a native input, where every character drawn becomes the text of the document, so none may be replaced. */
  input?: boolean;
  /** Font size of the block, which raised and lowered text is drawn smaller than. */
  size?: number;
}

const SUP: Record<string, string> = {
  "0": "⁰", "1": "¹", "2": "²", "3": "³", "4": "⁴", "5": "⁵", "6": "⁶", "7": "⁷", "8": "⁸", "9": "⁹", "+": "⁺", "-": "⁻", "−": "⁻", "=": "⁼", "(": "⁽", ")": "⁾",
  a: "ᵃ", b: "ᵇ", c: "ᶜ", d: "ᵈ", e: "ᵉ", f: "ᶠ", g: "ᵍ", h: "ʰ", i: "ⁱ", j: "ʲ", k: "ᵏ", l: "ˡ", m: "ᵐ", n: "ⁿ", o: "ᵒ", p: "ᵖ", r: "ʳ", s: "ˢ", t: "ᵗ", u: "ᵘ", v: "ᵛ", w: "ʷ", x: "ˣ", y: "ʸ", z: "ᶻ",
};
const SUB: Record<string, string> = {
  "0": "₀", "1": "₁", "2": "₂", "3": "₃", "4": "₄", "5": "₅", "6": "₆", "7": "₇", "8": "₈", "9": "₉", "+": "₊", "-": "₋", "−": "₋", "=": "₌", "(": "₍", ")": "₎",
  a: "ₐ", e: "ₑ", h: "ₕ", i: "ᵢ", j: "ⱼ", k: "ₖ", l: "ₗ", m: "ₘ", n: "ₙ", o: "ₒ", p: "ₚ", r: "ᵣ", s: "ₛ", t: "ₜ", u: "ᵤ", v: "ᵥ", x: "ₓ",
};
/** The raised or lowered forms Unicode has for these characters, or null when one of them has none. Only what is drawn changes, never the document. */
export function scriptForm(text: string, kind: "sub" | "sup"): string | null {
  const table = kind === "sup" ? SUP : SUB;
  let out = "";
  for (const character of text) {
    const form = table[character];
    if (!form) return null;
    out += form;
  }
  return out || null;
}

const WEB = Platform.OS === "web";
const SCRIPT_SCALE = 0.75;
const pixels = (value: string | undefined) => { const size = Number.parseFloat(value ?? ""); return Number.isFinite(size) && size >= 6 && size <= 96 ? size : undefined; };
const CASES = ["uppercase", "lowercase", "capitalize"];

type Style = { -readonly [K in keyof TextStyle]: TextStyle[K] };

/**
 * A text as nested spans. In `neutral` mode bold is drawn as a thicker stroke,
 * italic as a dotted underline, and inline code keeps the body typeface, so
 * the widths match the textarea underneath.
 *
 * Raised and lowered text: React Native cannot move a nested baseline on iOS and Android. A browser can, so there it is moved. On a
 * device, read-only text uses the raised and lowered characters Unicode has (H₂O, x²) and is drawn smaller where it has none;
 * inside an input it is only drawn smaller.
 */
export function markedText(unit: EditorText, theme: Theme, { neutral = false, onLinkPress, onCommentPress, comments, decorations, input = false, size = theme.type("base").fontSize ?? 16 }: MarkedTextOptions = {}): ReactNode {
  const { color } = theme;
  return segmentsOf(unit, decorations).map((segment, index) => {
    const style: Style = {};
    if (segment.bold) Object.assign(style, neutral ? { textShadowColor: color.text, textShadowOffset: { width: 0.55, height: 0 }, textShadowRadius: 0 } : { fontWeight: theme.fontWeight.bold });
    // An italic face has its own widths, so over a textarea it is marked and not slanted.
    if (segment.italic && !neutral) style.fontStyle = "italic";
    const dotted = segment.italic && neutral;
    let shown = segment.text;
    const script = segment.sup ? "sup" : segment.sub ? "sub" : null;
    if (script) {
      const form = WEB || input || neutral ? null : scriptForm(segment.text, script);
      if (form) shown = form;
      else {
        if (!neutral) style.fontSize = Math.round(size * SCRIPT_SCALE);
        if (WEB) Object.assign(style, { position: "relative", top: Math.round(size * (script === "sup" ? -0.35 : 0.2)) });
      }
    }
    // A face, a size or a case would move the letters off the textarea underneath, and a case inside an input would rewrite its text.
    if (!neutral) {
      if (segment.font) style.fontFamily = segment.font.split(",")[0]!.trim().replace(/^["']|["']$/g, "") || undefined;
      const sized = pixels(segment.size);
      if (sized && !script) Object.assign(style, { fontSize: sized, lineHeight: sized * theme.leading.relaxed });
      if (!input && segment.case && CASES.includes(segment.case)) style.textTransform = segment.case as TextStyle["textTransform"];
    }
    if (segment.math !== undefined) Object.assign(style, { backgroundColor: color.bgMuted }, neutral ? null : { fontFamily: theme.type("base", "normal", "relaxed", "mono").fontFamily });
    // In a browser another typeface in the line would make the line taller.
    if (segment.code) Object.assign(style, { backgroundColor: color.bgMuted }, neutral ? null : { fontFamily: theme.type("base", "normal", "relaxed", "mono").fontFamily }, WEB && !neutral ? { lineHeight: size } : null);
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
    if (!Object.keys(style).length && shown === segment.text) return segment.text;
    const press = segment.href !== undefined && onLinkPress ? () => onLinkPress(segment.href!) : noted && onCommentPress ? () => onCommentPress(segment.comment!) : undefined;
    return <RNText key={index} style={style} onPress={press} accessibilityRole={press ? (segment.href !== undefined ? "link" : "button") : undefined} accessibilityLabel={shown === segment.text ? undefined : segment.text}>{shown}</RNText>;
  });
}
