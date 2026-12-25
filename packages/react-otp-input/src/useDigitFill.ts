import { useLayoutEffect, useRef, type RefObject } from "react";
import { prefersReducedMotion } from "@virtari-packages/utils";

/**
 * Plays each new character into its cell. The character that moves is a copy
 * over the input, whose own text is hidden meanwhile: the input is never
 * replaced, so typing, paste and autofill go on underneath.
 */
export function useDigitFill(rootRef: RefObject<HTMLElement | null>, value: string) {
  const shown = useRef(value);
  useLayoutEffect(() => {
    const before = shown.current;
    shown.current = value;
    const root = rootRef.current;
    if (!root || before === value) return;
    const still = prefersReducedMotion(root) || root.closest("[data-vds-no-micro]") !== null;
    let turn = 0;
    root.querySelectorAll<HTMLElement>(".vds-otp-input__cell").forEach((cell, index) => {
      const char = value[index] ?? "";
      if (char === (before[index] ?? "")) return;
      const digit = cell.querySelector<HTMLElement>(".vds-otp-input__digit");
      if (!digit) return;
      delete cell.dataset.filling;
      digit.textContent = "";
      // A deletion moves later characters one cell back; only additions play.
      if (still || !char || value.length < before.length) return;
      digit.textContent = char;
      digit.style.setProperty("--_otp-turn", String(turn++));
      void digit.offsetWidth;
      cell.dataset.filling = "";
      const runs = digit.getAnimations();
      const done = () => {
        if (digit.getAnimations().some((run) => run.playState === "running")) return;
        delete cell.dataset.filling;
        digit.textContent = "";
      };
      if (runs.length) Promise.allSettled(runs.map((run) => run.finished)).then(done);
      else done();
    });
  }, [rootRef, value]);
}
