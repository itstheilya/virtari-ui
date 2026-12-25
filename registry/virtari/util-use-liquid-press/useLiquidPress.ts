import { useEffect, useRef, type RefObject } from "react";
import { bindLiquidMotion, type LiquidMotion, type LiquidMotionOptions } from "./liquidMotion";

export interface LiquidPressOptions extends LiquidMotionOptions {
  disabled?: boolean;
  /** When this value changes, the control swells once and lets go. Needs `body`. */
  pulse?: unknown;
}

/**
 * Press feedback for a control. It publishes where the press landed as
 * `--vds-press-x/y` with `data-pressed` for the press light, and lets a held
 * mouse or pen pull the control through a rubber band. With `body` it also
 * moves the control on springs: swell under a pointer, press, stretch, swing
 * back. A touch is never pulled and a scroll is never shown as a press. It
 * writes only `scale`, `translate` and custom properties, never handles or
 * prevents consumer events, and steps aside where liquid glass moves the part.
 */
export function useLiquidPress(
  ref: RefObject<HTMLElement | null>,
  { pull = true, body = false, content, ignore, fit = false, disabled = false, pulse }: LiquidPressOptions = {},
) {
  const motion = useRef<LiquidMotion | null>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || disabled) return;
    const bound = (motion.current = bindLiquidMotion(el, { pull, body, content, ignore, fit }));
    return () => {
      bound.destroy();
      motion.current = null;
    };
  }, [ref, pull, body, content, ignore, fit, disabled]);

  const last = useRef(pulse);
  useEffect(() => {
    if (Object.is(last.current, pulse)) return;
    last.current = pulse;
    motion.current?.pulse();
  }, [pulse]);
}
