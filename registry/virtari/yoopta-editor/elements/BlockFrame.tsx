import type { CSSProperties, ReactNode } from "react";
import type { YooEditor, YooptaBlockData } from "@yoopta/editor";

/*
 * Yoopta wraps a block in a plain div that says nothing of what the block is.
 * This frame around it says the kind, the nesting, the number and the distance
 * to the block before, so the style sheet can draw a document by the measures
 * of docs/editor-content.md, the same as every other editor of Virtari.
 */

const KINDS: Record<string, string> = {
  Paragraph: "paragraph", HeadingOne: "h1", HeadingTwo: "h2", HeadingThree: "h3", BulletedList: "bullet", NumberedList: "number", TodoList: "check",
  Blockquote: "quote", Callout: "callout", Accordion: "toggle", Code: "code", CodeGroup: "tabs", Divider: "divider", Image: "image", Video: "video",
  Embed: "embed", File: "file", Table: "table", Tabs: "tabs", Steps: "steps", Carousel: "carousel", MathBlock: "math", TableOfContents: "toc",
};
const TONES: Record<string, string> = { default: "neutral", info: "info", success: "success", warning: "warning", error: "danger" };
const LISTS = ["bullet", "number", "check"];
/** Blocks drawn as a box of their own stand further from their neighbours than text does. */
const BOXED = ["callout", "code", "table", "image", "video", "embed", "file", "math", "toc", "tabs", "steps", "carousel", "card"];

type Shared = { type?: unknown; startAt?: unknown; align?: unknown; block?: { type?: unknown } };
const rootOf = (block: YooptaBlockData) => block.value[0] as { props?: { theme?: unknown; vds?: Shared } } | undefined;

/** The kind of a block, by the names the shared document uses. */
function kindOf(block: YooptaBlockData): string {
  const shared = rootOf(block)?.props?.vds;

  // A paragraph that carries a block of another editor is drawn as a card.
  if (block.type === "Paragraph" && typeof shared?.block?.type === "string") return "card";
  if (block.type === "HeadingThree" && typeof shared?.type === "string" && /^h[4-6]$/.test(shared.type)) return shared.type;
  return KINDS[block.type] ?? "card";
}

/** The step of the spacing scale between two blocks: the first rule of the table that fits. */
function gapOf(kind: string, before: string | undefined): string {
  if (!before) return "0";
  if (LISTS.includes(kind) && LISTS.includes(before)) return "1";
  if (/^h[1-6]$/.test(before)) return "2";
  if (kind === "h1" || kind === "h2") return "6";
  if (kind === "h3") return "5";
  if (/^h[4-6]$/.test(kind)) return "4";
  if (BOXED.includes(kind) || BOXED.includes(before)) return "4";
  return "3";
}

const roman = (value: number) => {
  let left = value, out = "";

  for (const [amount, letters] of [[1000, "m"], [900, "cm"], [500, "d"], [400, "cd"], [100, "c"], [90, "xc"], [50, "l"], [40, "xl"], [10, "x"], [9, "ix"], [5, "v"], [4, "iv"], [1, "i"]] as const) {
    while (left >= amount) {
      out += letters;
      left -= amount;
    }
  }
  return out;
};
const letters = (value: number) => {
  let left = value, out = "";

  while (left > 0) {
    left -= 1;
    out = String.fromCharCode(97 + (left % 26)) + out;
    left = Math.floor(left / 26);
  }
  return out;
};
/** 1. a. i., then again, as the other editors number a nested list. */
const numberLabel = (ordinal: number, depth: number) =>
  `${depth % 3 === 0 ? ordinal : depth % 3 === 1 ? letters(ordinal) || "0" : roman(ordinal) || "0"}.`;

type Frame = { kind: string; gap: string; marker?: string };
const frames = new WeakMap<object, Map<string, Frame>>();

/** What every block of the document needs to know of the blocks before it, worked out once for each version of the document. */
function framesOf(blocks: Record<string, YooptaBlockData>): Map<string, Frame> {
  const known = frames.get(blocks);

  if (known) return known;

  const out = new Map<string, Frame>();
  const counts: number[] = [];
  let before: string | undefined;

  for (const block of Object.values(blocks).sort((a, b) => a.meta.order - b.meta.order)) {
    const kind = kindOf(block), depth = block.meta.depth ?? 0;
    const frame: Frame = { kind, gap: gapOf(kind, before) };

    // A numbered item counts on from the one before it on its level; anything shallower, or of another kind, ends the list.
    counts.length = Math.min(counts.length, depth + 1);
    if (kind === "number") {
      const start = Number(rootOf(block)?.props?.vds?.startAt);

      counts[depth] = counts[depth] === undefined ? (Number.isFinite(start) && start >= 0 ? Math.floor(start) : 1) : counts[depth]! + 1;
      frame.marker = numberLabel(counts[depth]!, depth);
    } else {
      counts.length = Math.min(counts.length, depth);
    }
    out.set(block.id, frame);
    before = kind;
  }
  frames.set(blocks, out);
  return out;
}

/** `renderBlock` of the Yoopta editor: the block, inside a frame that names it. */
export function renderBlockFrame(editor: YooEditor, { block, children, blockId }: { block: YooptaBlockData; children: ReactNode; blockId: string }) {
  const frame = framesOf(editor.children).get(blockId) ?? { kind: kindOf(block), gap: "3" };
  const depth = block.meta.depth ?? 0;
  const theme = rootOf(block)?.props?.theme;
  const style = {
    "--vds-yoopta-depth": depth,
    ...(frame.marker ? { "--vds-yoopta-marker": JSON.stringify(frame.marker) } : null),
  } as CSSProperties;

  return (
    <div
      className="vds-yoopta-editor__block"
      data-kind={frame.kind}
      data-gap={frame.gap}
      data-level={depth % 3}
      data-tone={frame.kind === "callout" ? TONES[typeof theme === "string" ? theme : "info"] ?? "info" : undefined}
      data-align={rootOf(block)?.props?.vds?.align === "justify" ? "justify" : undefined}
      data-single={frame.kind === "toggle" && (rootOf(block) as { children?: unknown[] } | undefined)?.children?.length === 1 ? "" : undefined}
      style={style}
    >
      {children}
    </div>
  );
}
