import type { Theme } from "@virtari-packages/native-core";
import { inputFontSize, type InputSize } from "@virtari-packages/native-input";

export type TextareaSize = InputSize;

/** One row is exactly as tall as an input of the same size, so the two line up in a form. */
export function textareaMetrics(theme: Theme, size: TextareaSize, fontScale = 1) {
  const fontSize = inputFontSize(theme, size);
  const lineHeight = Math.round(fontSize * theme.leading.normal);
  // The frame's own border takes one point on each side.
  const pad = Math.max(theme.space[1], (theme.size[size] - lineHeight) / 2 - 1);
  // The platform multiplies the line height by the text size setting; the padding stays.
  return { fontSize, lineHeight, pad, height: (rows: number) => rows * lineHeight * Math.max(1, fontScale) + pad * 2 };
}
