import { useImperativeHandle } from "react";
import { View } from "react-native";
import type { WaveProps } from "./types";

/** A browser cannot photograph a view, so there the content changes in one step and Skia is not loaded. */
export function Wave({ children, style, ref }: WaveProps) {
  useImperativeHandle(ref, () => ({ play: async ({ update }) => { update?.(); } }), []);
  return style ? <View style={style}>{children}</View> : <>{children}</>;
}
