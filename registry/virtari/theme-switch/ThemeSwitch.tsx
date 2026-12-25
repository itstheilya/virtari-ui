import { useEffect, useId, useRef, useState, type ComponentPropsWithoutRef, type FocusEvent, type MouseEvent, type PointerEvent, type Ref } from "react";
import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { LOOKS, type ThemeSwitchLook, type ThemeSwitchWords } from "./looks";
import { THEME_LEAD, motionIsOff, startThemeTransition, type ThemeTransitionEffect, type ThemeTransitionOptions, type ThemeTransitionPlayer } from "./themeTransition";

export type { ThemeSwitchLook, ThemeSwitchWords };
export type ThemeSwitchSize = "xs" | "sm" | "md" | "lg" | "xl";

export interface ThemeSwitchProps extends Omit<ComponentPropsWithoutRef<"button">, "children" | "role" | "type"> {
  /** Dark is on. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Set the theme here. It runs inside the page transition, a moment after the switch has turned. */
  onCheckedChange?: (dark: boolean) => void;
  /** `sky`, `pill`, `dial` and `liquid` are tracks. The others are icon buttons. Default `morph`. */
  look?: ThemeSwitchLook;
  /** The words on the track of the `liquid` look. Default `Light` and `Dark`. */
  words?: Partial<ThemeSwitchWords>;
  size?: ThemeSwitchSize;
  /** How the page changes, once the switch itself has turned. Default `ripple`, from the switch. `themeWave()` of `react-wave` fits here too. */
  effect?: ThemeTransitionEffect | ThemeTransitionPlayer;
  /** The other settings of the page transition. */
  transition?: Omit<ThemeTransitionOptions, "effect" | "lead">;
  ref?: Ref<HTMLButtonElement>;
}

/** A change the switch already shows and the page does not yet. */
interface Turn { timer: ReturnType<typeof setTimeout>; change: () => void }

/** Turns the dark theme on and off, and carries the new theme across the page. */
export function ThemeSwitch({
  checked: given, defaultChecked = false, onCheckedChange, look = "morph", words, size = "md", effect = "ripple", transition,
  className, onClick, onPointerEnter, onPointerDown, onFocus, ref, "aria-label": label, "aria-labelledby": labelledBy, ...props
}: ThemeSwitchProps) {
  const id = useId();
  const root = useRef<HTMLButtonElement>(null);
  const [own, setOwn] = useState(defaultChecked);
  const checked = given ?? own;
  /** What the switch shows while the page has not followed yet. A quick second press turns it back. */
  const [ahead, setAhead] = useState<boolean | null>(null);
  const heading = useRef<boolean | null>(null);
  const waiting = useRef<Turn | null>(null);
  /** The page effect that is on now. A change made meanwhile waits for its end, so two never run at once. */
  const running = useRef<Promise<void> | null>(null);
  const shown = ahead ?? checked;
  const { track, Art } = LOOKS[look];

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next = !(heading.current ?? checked);
    heading.current = next;
    setAhead(next);
    if (waiting.current) {
      // The page has not started to change, so it does not have to.
      clearTimeout(waiting.current.timer);
      waiting.current = null;
      heading.current = null;
      setAhead(null);
      return;
    }
    const change = () => {
      if (heading.current === next) { heading.current = null; setAhead(null); }
      setOwn(next);
      onCheckedChange?.(next);
    };
    const start = () => {
      waiting.current = null;
      const run: Promise<void> = startThemeTransition(change, { origin: root.current, ...transition, effect }).finally(() => {
        if (running.current === run) running.current = null;
      });
      running.current = run;
    };
    if (effect === "none" || motionIsOff()) return start();
    const turn: Turn = {
      change,
      timer: setTimeout(() => {
        const after = () => { if (waiting.current === turn) start(); };
        if (running.current) void running.current.then(after, after);
        else after();
      }, THEME_LEAD),
    };
    waiting.current = turn;
  };
  // Removed while the page was about to follow: the choice still counts.
  useEffect(() => () => {
    if (!waiting.current) return;
    clearTimeout(waiting.current.timer);
    waiting.current.change();
    waiting.current = null;
  }, []);
  const prepare = () => { if (typeof effect === "function") effect.prepare?.(); };

  return (
    <button
      {...props}
      ref={useComposedRefs(root, ref)}
      type="button"
      role="switch"
      aria-checked={shown}
      aria-label={label ?? (labelledBy ? undefined : "Dark mode")}
      aria-labelledby={labelledBy}
      className={cn("vds-theme-switch", className)}
      data-vds-theme-switch=""
      data-state={shown ? "checked" : "unchecked"}
      data-look={look}
      data-track={track ? "" : undefined}
      data-size={size}
      onClick={handleClick}
      onPointerEnter={(event: PointerEvent<HTMLButtonElement>) => { onPointerEnter?.(event); prepare(); }}
      onPointerDown={(event: PointerEvent<HTMLButtonElement>) => { onPointerDown?.(event); prepare(); }}
      onFocus={(event: FocusEvent<HTMLButtonElement>) => { onFocus?.(event); prepare(); }}
    >
      <Art id={id} words={{ light: words?.light ?? "Light", dark: words?.dark ?? "Dark" }} />
    </button>
  );
}
