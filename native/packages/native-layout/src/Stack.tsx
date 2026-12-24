import type { ReactNode, Ref } from "react";
import { View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { STACK_GAP, type LayoutGap } from "./Layout.tokens";
import { withText } from "./children";

export type StackGap = LayoutGap;

export interface StackProps extends Omit<ViewProps, "ref"> {
  gap?: StackGap;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Children one under another with even space between them. */
export function Stack({ gap = "md", style, children, ...props }: StackProps) {
  const theme = useTheme();
  return <View {...props} style={[{ gap: theme.space[STACK_GAP[gap]] }, style]}>{withText(children)}</View>;
}
