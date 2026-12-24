import type { TextStyle } from "react-native";
import type { Theme } from "@virtari-packages/native-core";
import type { EditorBlockType } from "./model";

export const EDITOR = {
  grip: 28,
  gripIcon: 16,
  marker: 26,
  checkbox: 20,
  quoteBar: 3,
  lift: 1.02,
  toolButton: 40,
  toolIcon: 20,
  imageRatio: 16 / 9,
};

/** Text style of a block. Headings are whole-block weights, so the web's mirrored text keeps the input's metrics. */
export function blockText(theme: Theme, type: EditorBlockType, done = false): TextStyle {
  const { color } = theme;
  switch (type) {
    case "h1": return { ...theme.type("2xl", "bold", "tight"), color: color.text };
    case "h2": return { ...theme.type("xl", "semibold", "tight"), color: color.text };
    case "h3": return { ...theme.type("lg", "semibold", "snug"), color: color.text };
    case "quote": return { ...theme.type("base", "normal", "relaxed"), color: color.textMuted };
    case "check": return { ...theme.type("base", "normal", "relaxed"), color: done ? color.textMuted : color.text, textDecorationLine: done ? "line-through" : "none" };
    default: return { ...theme.type("base", "normal", "relaxed"), color: color.text };
  }
}

/** Space above a block, so headings open a section and list items sit close. */
export function blockSpace(theme: Theme, type: EditorBlockType, previous: EditorBlockType | undefined): number {
  if (!previous) return 0;
  const list = (t: EditorBlockType) => t === "bullet" || t === "number" || t === "check";
  if (list(type) && list(previous)) return theme.space[1];
  if (type === "h1" || type === "h2" || type === "h3") return theme.space[5];
  return theme.space[3];
}
