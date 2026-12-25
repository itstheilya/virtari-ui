import type { ReactNode, RefObject } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import type { ViewRef } from "@virtari-packages/native-utils";

export type ThemeTransitionEffect = "wave" | "drip" | "ripple" | "circle" | "blinds" | "water" | "droplet" | "fade" | "none";
export type ThemeTransitionSide = "top" | "bottom" | "start" | "end";

export interface ThemeTransitionOptions {
  /**
   * `wave` and `drip` cross the screen from one side, `blinds` opens slats from one
   * side, `ripple` and `circle` grow from `origin`. `water` and `droplet` are a
   * shader: the old theme is seen through moving water, which bends it. Default `wave`.
   */
  effect?: ThemeTransitionEffect;
  /** Where `wave`, `drip` and `blinds` begin. Default `top`. */
  from?: ThemeTransitionSide;
  /** Where `ripple` and `circle` begin: a view, or a point in the window. Default the middle of the screen. */
  origin?: RefObject<ViewRef | null> | { x: number; y: number };
  /** In milliseconds. Each effect has its own default. */
  duration?: number;
  /** Color of the ribbon ahead of `wave`, `drip` and `ripple`. Default the primary color. `false` leaves it out. */
  crest?: string | false;
}

/** Runs `update`, which sets the new theme, behind the moving edge. */
export type StartThemeTransition = (update: () => void, options?: ThemeTransitionOptions) => Promise<void>;

export interface ThemeTransitionProps {
  /** The whole app, `VirtariProvider` included. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
}
