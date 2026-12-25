import { useCallback, useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@virtari-packages/utils";

/** Steps that come faster than this, such as a held key, are written plainly. */
const SCRUB_MS = 150;

/**
 * Rolls the digits that changed after a step. The layer is a picture over the
 * input, whose own text is hidden meanwhile; the input stays the one value that
 * is read out, edited and submitted.
 * Adapted from Liquid Glass UI (MIT), see THIRD_PARTY_NOTICES.md.
 */
export function useDigitRoll(
  inputRef: RefObject<HTMLInputElement | null>,
  layerRef: RefObject<HTMLElement | null>,
  text: string,
) {
  const step = useRef({ direction: 0, at: -Infinity });
  const shown = useRef(text);

  useLayoutEffect(() => {
    const from = shown.current;
    shown.current = text;
    const direction = step.current.direction;
    step.current.direction = 0;
    const input = inputRef.current;
    const layer = layerRef.current;
    if (!input || !layer || from === text) return;

    delete input.dataset.rolling;
    layer.replaceChildren();
    const now = performance.now();
    const scrubbing = now - step.current.at < SCRUB_MS;
    if (!direction) return;
    step.current.at = now;
    if (
      scrubbing || !from || !text || prefersReducedMotion(input) ||
      input.scrollWidth > input.clientWidth || input.closest("[data-vds-no-micro]")
    ) return;

    layer.style.left = `${input.offsetLeft}px`;
    layer.style.width = `${input.offsetWidth}px`;
    layer.dataset.direction = direction > 0 ? "up" : "down";
    let turn = 0;
    // Compared from the last digit, so 99 to 100 rolls in place.
    layer.append(...Array.from(text, (char, index) => {
      const old = from[index + from.length - text.length] ?? "";
      const slot = document.createElement("span");
      slot.className = "vds-number-input__digit";
      const next = document.createElement("span");
      next.textContent = char;
      slot.append(next);
      if (old !== char) {
        slot.dataset.changed = "";
        slot.style.setProperty("--_turn", String(Math.min(turn++, 2)));
        if (old) {
          const last = document.createElement("span");
          last.textContent = old;
          last.dataset.old = "";
          slot.append(last);
        }
      }
      return slot;
    }));
    input.dataset.rolling = "";
    const slots = layer.firstElementChild;
    const clear = () => {
      // A later step has its own digits, and clears them itself.
      if (layer.firstElementChild !== slots) return;
      delete input.dataset.rolling;
      layer.replaceChildren();
    };
    Promise.allSettled(layer.getAnimations({ subtree: true }).map((run) => run.finished)).then(clear);
  }, [inputRef, layerRef, text]);

  /** Call before a step is committed: 1 rolls up, -1 rolls down. */
  return useCallback((direction: number) => { step.current.direction = direction; }, []);
}
