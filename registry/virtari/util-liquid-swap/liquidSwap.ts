/*
 * A label that changes comes in out of a soft blur, letter by letter. After
 * GlassSwap of Liquid Glass UI (MIT, Copyright (c) 2026 Bilal Abdullah Gürşen,
 * https://github.com/bilalgursen/liquid-glass). See THIRD_PARTY_NOTICES.md.
 */
import { Fragment, createElement, isValidElement, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type RefObject } from "react";
import { prefersReducedMotion } from "./spring";

/** Times in milliseconds. A long label still finishes within `letters + spread`. */
export const LIQUID_SWAP = {
  letters: 300,
  gap: 14,
  spread: 220,
  blur: 5,
  piece: 340,
  rise: 4,
  ease: "cubic-bezier(0.23, 1, 0.32, 1)",
} as const;

// Scripts whose letters join or stack (Arabic, Persian, Hebrew points, Indic, Thai and others)
// must be shaped as whole words: cut into letters they fall apart.
const JOINED = /[\u0300-\u036f\u0590-\u08ff\u0900-\u0fff\u1000-\u109f\u1780-\u18af\u200c\u200d\ufb1d-\ufdff\ufe70-\ufeff]/;
const HIDDEN: CSSProperties = { position: "absolute", inlineSize: 1, blockSize: 1, overflow: "hidden", clipPath: "inset(50%)", whiteSpace: "nowrap" };

const still = prefersReducedMotion;

/** Words with their spaces, each word cut into letters where the script allows it. */
function pieces(text: string): string[][] {
  const words = text.split(/(\s+)/).filter(Boolean);
  if (JOINED.test(text)) return words.map((word) => [word]);
  const seg = typeof Intl !== "undefined" && "Segmenter" in Intl ? new Intl.Segmenter(undefined, { granularity: "grapheme" }) : null;
  return words.map((word) => (seg ? Array.from(seg.segment(word), (g) => g.segment) : Array.from(word)));
}

export interface LiquidSwapProps {
  /** Plain text. When it changes, the new text comes in letter by letter. */
  children: string;
}

/**
 * Text that changes as a liquid label does: the new text comes in out of a
 * blur, one letter after the other, or one word after the other in scripts
 * whose letters join. Nothing plays for the first text. Screen readers get the
 * text as one piece. Without motion the text is simply replaced.
 */
export function LiquidSwap({ children: text }: LiquidSwapProps): ReactNode {
  const [shown, setShown] = useState({ text, turn: 0, playing: false });
  // Derived during render, so the new text is on screen in the same paint as the change.
  if (shown.text !== text) setShown({ text, turn: shown.turn + 1, playing: true });
  const box = useRef<HTMLSpanElement>(null);

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const done = () => setShown((s) => (s.playing ? { ...s, playing: false } : s));
    const parts = el.querySelectorAll<HTMLElement>("[data-liquid-piece]");
    if (!parts.length || still(el) || !el.animate) return done();
    const gap = Math.min(LIQUID_SWAP.gap, LIQUID_SWAP.spread / parts.length);
    let lastOne: Animation | undefined;
    parts.forEach((part, i) => {
      lastOne = part.animate(
        [{ opacity: 0, filter: `blur(${LIQUID_SWAP.blur}px)` }, { opacity: 1, filter: "blur(0)" }],
        { duration: LIQUID_SWAP.letters, delay: i * gap, easing: LIQUID_SWAP.ease, fill: "backwards" },
      );
    });
    // The letters give way to plain text again, so kerning and width are those of the text at rest.
    lastOne!.onfinish = done;
    return () => { lastOne!.onfinish = null; };
  }, [shown.turn]);

  if (!shown.playing) return text;
  let n = 0;
  return createElement(
    Fragment,
    null,
    createElement(
      "span",
      { key: shown.turn, ref: box, "aria-hidden": true, "data-liquid-swap": "" },
      pieces(text).map((word, i) =>
        /^\s+$/.test(word[0]!)
          ? word[0]
          : createElement("span", { key: i, style: { whiteSpace: "nowrap" } }, word.map((piece) => createElement("span", { key: n, "data-liquid-piece": n++ }, piece))),
      ),
    ),
    createElement("span", { style: HIDDEN }, text),
  );
}

function sameLook(a: ReactNode, b: ReactNode): boolean {
  if (isValidElement(a) && isValidElement(b)) return a.type === b.type && a.key === b.key;
  if (isValidElement(a) || isValidElement(b)) return false;
  return (a == null || a === false) === (b == null || b === false);
}

/**
 * Plays `ref` in out of a soft blur when what it shows becomes something else:
 * another element type or key, or something where there was nothing. Use it
 * for an icon slot. Nothing plays on mount or without motion.
 */
export function useLiquidEnter(ref: RefObject<HTMLElement | null>, look: ReactNode) {
  const last = useRef(look);
  useLayoutEffect(() => {
    const same = sameLook(last.current, look);
    last.current = look;
    const el = ref.current;
    if (same || !el || !el.animate || still(el)) return;
    el.animate(
      [{ opacity: 0, filter: "blur(3px)", translate: `0 ${LIQUID_SWAP.rise}px`, scale: 0.6 }, { opacity: 1, filter: "blur(0)", translate: "0 0", scale: 1 }],
      { duration: LIQUID_SWAP.piece, easing: LIQUID_SWAP.ease },
    );
  });
}
