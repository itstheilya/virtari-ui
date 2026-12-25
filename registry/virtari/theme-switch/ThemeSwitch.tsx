import { useId, useRef, useState, type ComponentPropsWithoutRef, type MouseEvent, type Ref } from "react";
import { cn } from "../../lib/utils/cn";
import { useComposedRefs } from "../../lib/utils/useComposedRefs";
import { LOOKS, type ThemeSwitchLook } from "./looks";
import { startThemeTransition, type ThemeTransitionEffect, type ThemeTransitionOptions } from "./themeTransition";

export type { ThemeSwitchLook };
export type ThemeSwitchSize = "sm" | "md" | "lg";

export interface ThemeSwitchProps extends Omit<ComponentPropsWithoutRef<"button">, "children" | "role" | "type"> {
  /** Dark is on. */
  checked?: boolean;
  defaultChecked?: boolean;
  /** Set the theme here. It runs inside the page transition. */
  onCheckedChange?: (dark: boolean) => void;
  /** `sky`, `pill` and `dial` are tracks. The others are icon buttons. Default `morph`. */
  look?: ThemeSwitchLook;
  size?: ThemeSwitchSize;
  /** How the page changes. Default `ripple`, from the switch. */
  effect?: ThemeTransitionEffect;
  /** The other settings of the page transition. */
  transition?: Omit<ThemeTransitionOptions, "effect">;
  ref?: Ref<HTMLButtonElement>;
}

/** Turns the dark theme on and off, and carries the new theme across the page. */
export function ThemeSwitch({
  checked: given, defaultChecked = false, onCheckedChange, look = "morph", size = "md", effect = "ripple", transition,
  className, onClick, ref, "aria-label": label, "aria-labelledby": labelledBy, ...props
}: ThemeSwitchProps) {
  const id = useId();
  const root = useRef<HTMLButtonElement>(null);
  const [own, setOwn] = useState(defaultChecked);
  const checked = given ?? own;
  /** Where a change that is still on its way will land, so a quick second press turns it back. */
  const heading = useRef<boolean | null>(null);
  const { track, Art } = LOOKS[look];

  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    onClick?.(event);
    if (event.defaultPrevented) return;
    const next = !(heading.current ?? checked);
    heading.current = next;
    void startThemeTransition(() => {
      if (heading.current === next) heading.current = null;
      setOwn(next);
      onCheckedChange?.(next);
    }, { origin: root.current, ...transition, effect });
  };

  return (
    <button
      {...props}
      ref={useComposedRefs(root, ref)}
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label ?? (labelledBy ? undefined : "Dark mode")}
      aria-labelledby={labelledBy}
      className={cn("vds-theme-switch", className)}
      data-vds-theme-switch=""
      data-state={checked ? "checked" : "unchecked"}
      data-look={look}
      data-track={track ? "" : undefined}
      data-size={size}
      onClick={handleClick}
    >
      <Art id={id} />
    </button>
  );
}
