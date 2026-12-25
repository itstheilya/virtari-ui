import { useMemo } from "react";
import type { Environment } from "./theme";

/**
 * `colors={{ … }}` written in place is a new object on every render of the app's root. `createTheme` returns the
 * same theme for the same values, so the environment is held until the theme, direction or motion really changes.
 * Otherwise everything that reads the theme would render again each time.
 */
export function useSettled(made: Environment): Environment {
  // `made` with the same theme holds the same options, value for value.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  return useMemo(() => made, [made.theme, made.direction, made.reducedMotion]);
}
