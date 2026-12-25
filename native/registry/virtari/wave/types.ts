import type { ReactNode, Ref } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import type { Stage } from "./context";

export interface WaveRef { play: Stage }

export interface WaveProps {
  /** The whole app, `VirtariProvider` included, or one box, such as a card. */
  children?: ReactNode;
  /** The corners of the box, so that the wave ends where it does, such as `theme.radius.card`. */
  radius?: number;
  /** The app fills the screen by itself. A box takes the size of its content. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<WaveRef>;
}
