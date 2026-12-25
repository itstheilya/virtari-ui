import type { ShaderPaletteInput } from "@virtari-packages/react-shaders";
import { playWave, prepareWave, type WaveFrom } from "./wave";

export interface ThemeWaveOptions {
  /** Where the band begins, or `origin` for a ring that leaves the switch. Default `top`. */
  from?: WaveFrom;
  /** Colors on the way to dark and on the way to light. Default `dusk` and `tide`. */
  dark?: ShaderPaletteInput;
  light?: ShaderPaletteInput;
}

/** The part of a theme transition that it fills in. The same shape as in `react-theme-switch`, so that neither needs the other. */
interface Turn { origin?: Element | { x: number; y: number } | null; from?: "top" | "bottom" | "start" | "end" }

/**
 * The wave as an effect of `ThemeSwitch` and `startThemeTransition`:
 * `<ThemeSwitch effect={themeWave()} />`. Dusk comes with the dark theme and the
 * tide with the light one. Make it once, outside the component.
 */
export function themeWave({ from, dark = "dusk", light = "tide" }: ThemeWaveOptions = {}) {
  const play = (update: () => void, turn: Turn = {}): Promise<void> => playWave({ update, origin: turn.origin, from: from ?? turn.from ?? "top", palette: { dark, light } });
  return Object.assign(play, { prepare: () => prepareWave(from ?? "top") });
}
