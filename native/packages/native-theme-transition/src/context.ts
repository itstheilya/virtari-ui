import { createContext, useCallback, useContext } from "react";
import { useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { useEvent } from "@virtari-packages/native-utils";
import type { Side } from "./geometry";
import type { StartThemeTransition, ThemeTransitionOptions } from "./types";

export interface Resolved extends Omit<ThemeTransitionOptions, "from" | "effect" | "crest"> {
  effect: NonNullable<ThemeTransitionOptions["effect"]>;
  side: Side;
  crest: string | false;
}
export const ThemeTransitionContext = createContext<((update: () => void, options: Resolved) => Promise<void>) | null>(null);

/**
 * Returns the function that starts a transition. Options given here are the
 * defaults for every call. Without `ThemeTransition` around the app, and with
 * reduced motion, the theme changes in one step.
 */
export function useThemeTransition(defaults: ThemeTransitionOptions = {}): StartThemeTransition {
  const run = useContext(ThemeTransitionContext);
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const start = useEvent((update: () => void, options: ThemeTransitionOptions | undefined): Promise<void> => {
    const { effect = "wave", from = "top", crest = theme.color.primarySolid, ...rest } = { ...defaults, ...options };
    if (!run || reduced || effect === "none") {
      update();
      return Promise.resolve();
    }
    const side: Side = from === "start" || from === "end" ? ((from === "start") === rtl ? "right" : "left") : from;
    return run(update, { ...rest, effect, side, crest });
  });
  return useCallback(async (update, options) => { await start(update, options); }, [start]);
}
