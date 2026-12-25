import { useCallback, useContext, type RefObject } from "react";
import { useDirection, useEnvironment, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import type { ShaderPaletteInput } from "@virtari-packages/native-shaders";
import { useEvent } from "@virtari-packages/native-utils";
import { WaveContext, type Origin, type Stage } from "./context";
import type { WaveRef } from "./types";

export type WaveFrom = "origin" | "top" | "bottom" | "start" | "end";

export interface WaveOptions {
  /**
   * Changes the content, which then shows behind the wave. Without it the wave
   * only passes, as for a confirmation.
   */
  update?: () => void;
  /** `origin`, a ring that leaves one place, or a side, from which a broad band crosses. Default `origin`. */
  from?: WaveFrom;
  /** What was pressed: a ref to a view, or a point in the window. The ring leaves from it, and a band is centered on it. Default the middle. */
  origin?: Origin | null;
  /**
   * A palette of the shaders, or one to four theme colors. Default `brand`, the
   * colors of the theme. When the
   * update changes the theme, give one for each theme that it can turn to.
   */
  palette?: ShaderPaletteInput | { dark: ShaderPaletteInput; light: ShaderPaletteInput };
  /** Before a band crosses, the old content leans towards `origin` for a moment. Default true for the app, false for a box. */
  lean?: boolean;
}
export type PlayWave = (options?: WaveOptions) => Promise<void>;

function usePlay(pick: (context: { near: Stage; app: Stage } | null) => Stage | null | undefined): PlayWave {
  const context = useContext(WaveContext);
  const theme = useTheme(), { options } = useEnvironment();
  const reduced = useReducedMotion(), mirror = useDirection() === "rtl";
  const themeNow = useEvent(() => theme);
  const play = useEvent((given: WaveOptions): Promise<void> => {
    const { update, from = "origin", origin, palette = "brand", lean } = given, stage = pick(context);
    // More contrast asks for plain surfaces, as with every shader.
    if (!stage || reduced || options.highContrast) {
      update?.();
      return Promise.resolve();
    }
    const palettes = typeof palette === "object" && "dark" in palette ? palette : { dark: palette, light: palette };
    const side = from === "origin" ? 4 : from === "top" ? 0 : from === "bottom" ? 1 : (from === "start") === mirror ? 3 : 2;
    return stage({ update, origin, side, lean, mirror, ...palettes, theme: () => themeNow()! });
  });
  return useCallback(async (given = {}) => { await play(given); }, [play]);
}

/**
 * Returns the function that sends a wave across a `Wave`: the one of `target`,
 * or else the nearest one around this component. With reduced motion, with more
 * contrast and without a `Wave` the content changes in one step.
 */
export function useWave(target?: RefObject<WaveRef | null>): PlayWave {
  return usePlay((context) => (target ? target.current?.play : context?.near));
}

export interface ThemeWaveOptions {
  /** Where the band begins, or `origin` for a ring that leaves the switch. Default `top`. */
  from?: WaveFrom;
  /** Colors on the way to dark and on the way to light. Default `dusk` and `tide`. */
  dark?: ShaderPaletteInput;
  light?: ShaderPaletteInput;
}

/**
 * The wave as the `transition` of `ThemeSwitch`, across the outermost `Wave`.
 * Dusk comes with the dark theme and the tide with the light one.
 */
export function useThemeWave({ from = "top", dark = "dusk", light = "tide" }: ThemeWaveOptions = {}) {
  const play = usePlay((context) => context?.app);
  const start = useEvent((update: () => void, options?: { origin?: Origin | null }) => play({ update, from, origin: options?.origin, palette: { dark, light } }));
  return useCallback(async (update: () => void, options?: { origin?: Origin | null }) => { await start(update, options); }, [start]);
}
