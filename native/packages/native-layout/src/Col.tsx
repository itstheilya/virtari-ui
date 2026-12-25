import { createContext, useContext, type ReactNode, type Ref } from "react";
import { View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import type { ViewRef } from "@virtari-packages/native-utils";
import { ALIGN } from "./Layout.tokens";
import { withText } from "./children";

/** Column count, `"full"` for the whole row, or `"auto"` for one column. */
export type ColSpan = number | "full" | "auto";
export type ColAlign = "start" | "center" | "end" | "stretch";
export type ColJustify = "start" | "center" | "end" | "stretch";

export interface ColProps extends Omit<ViewProps, "ref"> {
  /** Columns it takes on a phone. Default is one. */
  span?: ColSpan;
  /** From a window width of 640, or a row width of 640 when the `Row` has `container`. */
  spanSm?: ColSpan;
  /** From 768. */
  spanMd?: ColSpan;
  /** From 1024. */
  spanLg?: ColSpan;
  /** From 1280. */
  spanXl?: ColSpan;
  /** First column, counted from 1, at every width. */
  start?: number;
  /** Lower numbers are drawn first. Screen readers follow the drawn order. */
  order?: number;
  align?: ColAlign;
  justify?: ColJustify;
  /** Flex rows only. */
  grow?: number;
  /** Flex rows only. Default 1. */
  shrink?: number;
  /** Flex rows only: a number of points or a percentage. */
  basis?: ViewStyle["flexBasis"];
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export const RowContext = createContext<"grid" | "flex" | null>(null);

/** One column. Put it directly inside a `Row`, which reads its span and position. */
export function Col({
  span: _span, spanSm: _sm, spanMd: _md, spanLg: _lg, spanXl: _xl, start: _start, order: _order,
  align, justify, grow, shrink = 1, basis, style, children, ...props
}: ColProps) {
  const row = useContext(RowContext);
  return (
    <RowContext.Provider value={null}>
      <View
        {...props}
        style={[
          row === "grid" ? { flexGrow: 1, alignSelf: ALIGN[justify ?? "stretch"] } : null,
          row === "flex" ? { flexGrow: grow, flexShrink: shrink, flexBasis: basis, alignSelf: align ? ALIGN[align] : undefined } : null,
          style,
        ]}
      >
        {withText(children)}
      </View>
    </RowContext.Provider>
  );
}
