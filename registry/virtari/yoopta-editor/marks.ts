import { createElement, type CSSProperties, type ReactNode } from "react";
import { Bold, Italic, Underline, Strike, CodeMark, Highlight } from "@yoopta/marks";
import { createYooptaMark, type YooptaMark } from "@yoopta/editor";

type LeafMarkProps = { children: ReactNode; leaf: Record<string, unknown> };

const FONT_SIZE =
  /^(\d*\.?\d+(px|pt|em|rem|%)|var\(--[\w-]+\)|(xx?-)?(small|large)|medium|smaller|larger)$/i;
const FONT_FAMILY = /^(var\(--[\w-]+\)|[\w\s,'"-]+)$/;
const CASES = ["uppercase", "lowercase", "capitalize"];

/** A stored value that is of the expected kind, or nothing. A document is untrusted. */
function safe(value: unknown, allowed: RegExp) {
  return typeof value === "string" && value.length <= 160 && allowed.test(value.trim())
    ? value.trim()
    : undefined;
}

function styled(type: string, read: (value: unknown) => CSSProperties | undefined) {
  return createYooptaMark<LeafMarkProps>({
    type,
    render: ({ children, leaf }) => {
      const style = read(leaf[type]);

      return style
        ? createElement("span", { style, "data-mark": type }, children)
        : createElement("span", null, children);
    },
  });
}

function tagged(type: string, tag: "sub" | "sup") {
  return createYooptaMark<LeafMarkProps>({
    type,
    render: ({ children, leaf }) =>
      createElement(leaf[type] === true ? tag : "span", null, children),
  });
}

/*
 * Marks the editor has no tool for, but which a document written by another
 * Virtari editor carries on its text: they are shown, kept and written back.
 */
const Sub = tagged("sub", "sub");
const Sup = tagged("sup", "sup");
const FontFamily = styled("fontFamily", (value) => {
  const fontFamily = safe(value, FONT_FAMILY);

  return fontFamily ? { fontFamily } : undefined;
});
const FontSize = styled("fontSize", (value) => {
  const fontSize = safe(value, FONT_SIZE);

  return fontSize ? { fontSize } : undefined;
});
const TextTransform = styled("textTransform", (value) =>
  typeof value === "string" && CASES.includes(value)
    ? { textTransform: value as CSSProperties["textTransform"] }
    : undefined,
);
/** `comments` holds the ids of the threads on this text. */
const Comments = createYooptaMark<LeafMarkProps>({
  type: "comments",
  render: ({ children, leaf }) => {
    const ids = Array.isArray(leaf.comments)
      ? leaf.comments.filter((id): id is string => typeof id === "string" && id !== "")
      : [];

    return ids.length
      ? createElement(
          "span",
          { className: "vds-yoopta-editor__comment", "data-comment": ids.join(" ") },
          children,
        )
      : createElement("span", null, children);
  },
});

export const YOOPTA_MARKS: YooptaMark<unknown>[] = [
  Bold as unknown as YooptaMark<unknown>,
  Italic as unknown as YooptaMark<unknown>,
  Underline as unknown as YooptaMark<unknown>,
  Strike as unknown as YooptaMark<unknown>,
  CodeMark as unknown as YooptaMark<unknown>,
  Highlight as unknown as YooptaMark<unknown>,
  Sub as unknown as YooptaMark<unknown>,
  Sup as unknown as YooptaMark<unknown>,
  FontFamily as unknown as YooptaMark<unknown>,
  FontSize as unknown as YooptaMark<unknown>,
  TextTransform as unknown as YooptaMark<unknown>,
  Comments as unknown as YooptaMark<unknown>,
];
