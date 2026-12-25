import { createContext, type RefObject } from "react";
import { useControlGlass, useReducedMotion } from "@virtari-packages/native-core";
import { usePressMotion } from "@virtari-packages/native-primitives";
import type { PressMotion } from "@virtari-packages/native-primitives";
import type { ButtonColor, ButtonSize, ButtonVariant } from "./Button.tokens";

export interface ButtonGroupContextValue {
  color?: ButtonColor;
  variant?: ButtonVariant;
  size?: ButtonSize;
  disabled?: boolean;
  /** The group presses as one body, so its buttons do not shrink on their own. */
  attached?: boolean;
  /** The body of an attached group, which its buttons press, pull and release. */
  motion?: PressMotion;
}
/** What a `ButtonGroup` gives the buttons inside it. A button's own props win. */
export const ButtonGroupContext = createContext<ButtonGroupContextValue | null>(null);

/**
 * The one body an attached group is: its buttons press it, pull it and let it go together.
 * `to` is how far it gives, `host` the group's own view. Put `body` in that view's style and call `measure` when it is laid out.
 */
export function useGroupMotion(to: number, host: RefObject<unknown>): PressMotion {
  const reduced = useReducedMotion();
  const swell = useControlGlass();
  return usePressMotion({ to, swell, pull: true, reduced, host });
}
