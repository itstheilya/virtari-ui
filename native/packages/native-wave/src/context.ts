import { createContext, type RefObject } from "react";
import type { Theme } from "@virtari-packages/native-core";
import type { ShaderPaletteInput } from "@virtari-packages/native-shaders";
import type { ViewRef } from "@virtari-packages/native-utils";

export type Origin = RefObject<ViewRef | null> | { x: number; y: number };

export interface Run {
  /** Changes the content. */
  update?: () => void;
  origin?: Origin | null;
  /** 0 top, 1 bottom, 2 left, 3 right, 4 a ring. */
  side: number;
  lean?: boolean;
  mirror: boolean;
  /** One for each theme that the update can turn to. */
  dark: ShaderPaletteInput;
  light: ShaderPaletteInput;
  /** Read after the update, so it is the theme that has come. */
  theme: () => Theme;
}
/** A box that a wave can cross. */
export type Stage = (run: Run) => Promise<void>;
/** The nearest `Wave` around, and the outermost one, which holds the app. */
export const WaveContext = createContext<{ near: Stage; app: Stage } | null>(null);
