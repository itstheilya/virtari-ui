import type { ReactNode, Ref } from "react";
import type { StyleProp, ViewProps, ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { STACK_GAP, type LayoutGap } from "./Layout.tokens";
import { Tracks } from "./Tracks";
import { fillCell, listChildren } from "./children";

export type GridGap = LayoutGap;

export interface GridProps extends Omit<ViewProps, "ref"> {
  gap?: GridGap;
  /** Narrowest a column may get, in points. As many equal columns as fit are drawn. */
  minItemWidth?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Equal columns, as many as fit. Draws every child at once, so it is for short sets and not for long lists. */
export function Grid({ gap = "md", minItemWidth, children, ...props }: GridProps) {
  const theme = useTheme();
  const space = theme.space[STACK_GAP[gap]];
  const cells = listChildren(children).map((child) => ({ span: 1, node: fillCell(child) }));
  return <Tracks {...props} cells={cells} cols={{ min: minItemWidth ?? theme.layout.rowMinCol }} colGap={space} rowGap={space} />;
}
