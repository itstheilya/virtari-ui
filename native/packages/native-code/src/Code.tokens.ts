import type { TextSize, Theme } from "@virtari-packages/native-core";
import { withAlpha } from "@virtari-packages/native-utils";
import type { CodeTokenRole } from "./tokenize";

export type CodeBlockVariant = "card" | "minimal" | "embedded";
export type CodeBlockSize = "sm" | "md" | "lg";
export type InlineCodeColor = "neutral" | "primary" | "accent";

type Step = keyof Theme["space"];
export const CODE_SIZES: Record<CodeBlockSize, { text: TextSize; leading: number; padBlock: Step; padInline: Step; gutter: Step; headBlock: Step; headInline: Step }> = {
  sm: { text: "xs", leading: 1.55, padBlock: 2, padInline: 3, gutter: 2, headBlock: 1.5, headInline: 3 },
  md: { text: "sm", leading: 1.6, padBlock: 3, padInline: 4, gutter: 3, headBlock: 2, headInline: 3 },
  lg: { text: "base", leading: 1.65, padBlock: 4, padInline: 5, gutter: 4, headBlock: 3, headInline: 4 },
};

/** Width of one character of the platform monospace faces, as a share of the font size. Rounded up so a line never wraps early. */
export const MONO_ADVANCE = 0.62;
export const COPY_BUTTON = 32;
export const COPY_ICON = 16;
export const COPIED_FOR = 2000;
export const DIFF_MARK = 3;

export interface CodeMetrics {
  fontSize: number;
  lineHeight: number;
  padBlock: number;
  padInline: number;
  gutter: number;
  headBlock: number;
  headInline: number;
  /** Width of one character. */
  advance: number;
}

export function codeMetrics(theme: Theme, size: CodeBlockSize, variant: CodeBlockVariant): CodeMetrics {
  const step = CODE_SIZES[size];
  const fontSize = theme.fontSize[step.text];
  const flush = variant === "minimal";
  return {
    fontSize,
    lineHeight: Math.round(fontSize * step.leading),
    padBlock: flush ? 0 : theme.space[step.padBlock],
    padInline: flush ? 0 : theme.space[step.padInline],
    gutter: theme.space[step.gutter],
    headBlock: theme.space[step.headBlock],
    headInline: flush ? 0 : theme.space[step.headInline],
    advance: fontSize * MONO_ADVANCE,
  };
}

export function codeChrome(theme: Theme, variant: CodeBlockVariant) {
  const { color } = theme;
  const card = variant === "card";
  const line = theme.surface.surface.solidBorder ?? color.borderSubtle;
  return {
    background: variant === "minimal" ? "transparent" : color.surfaceContainer,
    border: card ? line : "transparent",
    borderWidth: card ? 1 : 0,
    radius: variant === "embedded" ? 0 : theme.radius.code,
    header: variant === "minimal" ? "transparent" : withAlpha(color.text, 0.04),
    divider: variant === "minimal" ? "transparent" : line,
    gutter: color.textMuted,
    lineHighlight: color.primaryBg,
    diffAdd: color.successBg,
    diffAddMark: color.successSolid,
    diffRemove: color.dangerBg,
    diffRemoveMark: color.dangerSolid,
  };
}

/** Syntax colors are the theme's readable text roles, so they hold their contrast in every scheme. */
export function tokenColor({ color }: Theme, role: CodeTokenRole | undefined): string {
  switch (role) {
    case "keyword": case "heading": return color.primaryText;
    case "string": return color.successText;
    case "number": case "constant": case "attribute": return color.warningText;
    case "comment": case "operator": case "punctuation": return color.textMuted;
    case "function": case "property": return color.infoText;
    case "tag": return color.dangerText;
    case "type": case "variable": return color.accentText;
    case "link": return color.textLink;
    default: return color.text;
  }
}

export function inlineCodePaint({ color, surface }: Theme, name: InlineCodeColor) {
  if (name === "primary") return { background: color.primaryBg, ink: color.primaryText, border: "transparent" };
  if (name === "accent") return { background: color.accentBg, ink: color.accentText, border: "transparent" };
  return { background: color.bgMuted, ink: color.text, border: surface.surface.solidBorder ?? color.borderSubtle };
}

export const KEY_WIDTH = 40;
export const KEY_HEIGHT = 36;
