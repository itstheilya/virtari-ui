import type { Ref } from "react";
import { Platform, StyleSheet, Text, type TextProps, type TextStyle } from "react-native";
import { Slot } from "@virtari-packages/native-primitives";
import type { TextRef } from "@virtari-packages/native-utils";

export interface VisuallyHiddenProps extends Omit<TextProps, "ref"> {
  /** Hides the only child instead of adding a text element. */
  asChild?: boolean;
  ref?: Ref<TextRef>;
}

/** Words for a screen reader that nobody sees. */
export function VisuallyHidden({ asChild = false, style, ref, ...props }: VisuallyHiddenProps) {
  const Comp = asChild ? Slot : Text;
  return <Comp ref={ref as never} {...props} style={[styles.hidden, style]} />;
}

const styles = StyleSheet.create({
  // One point, not zero, and not transparent: readers skip what has no size or no opacity.
  hidden: {
    position: "absolute", width: 1, height: 1, margin: -1, padding: 0, borderWidth: 0, overflow: "hidden", color: "transparent",
    ...(Platform.OS === "web" ? ({ whiteSpace: "nowrap", clipPath: "inset(50%)" } as unknown as TextStyle) : null),
  },
});
