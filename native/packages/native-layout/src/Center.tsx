import type { ReactNode, Ref } from "react";
import { View, type DimensionValue, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { CENTER_CHARACTERS, CENTER_GUTTER, characters } from "./Layout.tokens";
import { WidthGuess } from "./Tracks";
import { withText } from "./children";

export type CenterMaxWidth = keyof typeof CENTER_CHARACTERS;
export type CenterGutter = keyof typeof CENTER_GUTTER;

export interface CenterProps extends Omit<ViewProps, "ref"> {
  /** Reading width: about 40, 60, 80 or 100 characters. */
  maxWidth?: CenterMaxWidth;
  gutter?: CenterGutter;
  /** Also centers each child on its own width. */
  intrinsic?: boolean;
  /** Any widest size. Wins over `maxWidth`. */
  maxInlineSize?: DimensionValue;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Centers a reading column across the screen. The gutter is added outside `maxWidth`. */
export function Center({ maxWidth = "md", gutter = "md", intrinsic = false, maxInlineSize, style, children, ...props }: CenterProps) {
  const theme = useTheme();
  const side = theme.space[CENTER_GUTTER[gutter]];
  const widest = maxInlineSize ?? characters(theme, CENTER_CHARACTERS[maxWidth]);
  return (
    <View
      {...props}
      style={[
        {
          width: "100%",
          maxWidth: typeof widest === "number" ? widest + side * 2 : widest,
          paddingHorizontal: side,
          marginHorizontal: "auto",
          alignItems: intrinsic ? "center" : undefined,
        },
        style,
      ]}
    >
      <WidthGuess max={typeof widest === "number" ? widest + side * 2 : widest} inset={side}>{withText(children)}</WidthGuess>
    </View>
  );
}
