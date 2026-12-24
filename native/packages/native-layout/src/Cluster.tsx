import type { ReactNode, Ref } from "react";
import { View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { ALIGN, CLUSTER_GAP, JUSTIFY, type LayoutGap } from "./Layout.tokens";
import { withText } from "./children";

export type ClusterGap = LayoutGap;
export type ClusterAlign = keyof typeof ALIGN;
export type ClusterJustify = keyof typeof JUSTIFY;

export interface ClusterProps extends Omit<ViewProps, "ref"> {
  gap?: ClusterGap;
  align?: ClusterAlign;
  justify?: ClusterJustify;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Children side by side, each as wide as its content, wrapping when they run out of room. */
export function Cluster({ gap = "md", align = "center", justify = "start", style, children, ...props }: ClusterProps) {
  const theme = useTheme();
  return (
    <View
      {...props}
      style={[{ flexDirection: "row", flexWrap: "wrap", gap: theme.space[CLUSTER_GAP[gap]], alignItems: ALIGN[align], justifyContent: JUSTIFY[justify] }, style]}
    >
      {withText(children)}
    </View>
  );
}
