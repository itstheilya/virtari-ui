import type { ReactNode, Ref } from "react";
import { View, type DimensionValue, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { GUTTER, contentWidth, type LayoutWidth } from "./Layout.tokens";
import { WidthGuess } from "./Tracks";
import { withText } from "./children";

export type ContainerWidth = LayoutWidth;
export type ContainerGutter = keyof typeof GUTTER;

export interface ContainerProps extends Omit<ViewProps, "ref"> {
  width?: ContainerWidth;
  /** Any widest size. Wins over `width`. */
  maxInlineSize?: DimensionValue;
  gutter?: ContainerGutter;
  /** Centers it in its parent. Default true. */
  center?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function Container({ width = "xl", maxInlineSize, gutter = "md", center = true, style, children, ...props }: ContainerProps) {
  const theme = useTheme();
  const widest = maxInlineSize ?? contentWidth(theme, width);
  const side = theme.layout[GUTTER[gutter]];
  return (
    <View
      {...props}
      style={[
        {
          width: "100%",
          maxWidth: widest,
          paddingHorizontal: side,
          marginHorizontal: center ? "auto" : 0,
        },
        style,
      ]}
    >
      <WidthGuess max={widest} inset={side}>{withText(children)}</WidthGuess>
    </View>
  );
}
