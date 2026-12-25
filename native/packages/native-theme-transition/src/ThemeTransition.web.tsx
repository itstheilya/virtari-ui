import type { ThemeTransitionProps } from "./types";

/** A browser cannot photograph a view, so there the theme changes in one step and Skia is not loaded. */
export function ThemeTransition({ children }: ThemeTransitionProps) {
  return <>{children}</>;
}
