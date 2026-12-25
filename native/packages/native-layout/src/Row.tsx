import type { ReactElement, ReactNode, Ref } from "react";
import { View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import { useTheme, type Theme } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { ALIGN, JUSTIFY, ROW_GAP } from "./Layout.tokens";
import { Col, RowContext, type ColProps, type ColSpan } from "./Col";
import { Tracks } from "./Tracks";
import { fillCell, listChildren } from "./children";

export type RowMode = "grid" | "flex";
export type RowCols = 1 | 2 | 3 | 4 | 6 | 8 | 12;
export type RowGap = keyof typeof ROW_GAP;
export type RowAlign = keyof typeof ALIGN;
export type RowJustify = keyof typeof JUSTIFY;

export interface RowProps extends Omit<ViewProps, "ref"> {
  /** `grid` has equal columns. `flex` lets content set the widths. */
  mode?: RowMode;
  /** Columns of the grid. Default 12. */
  cols?: RowCols;
  gap?: RowGap;
  /** Space between columns. Wins over `gap`. */
  colGap?: RowGap;
  /** Space between lines. Wins over `gap`. */
  rowGap?: RowGap;
  align?: RowAlign;
  justify?: RowJustify;
  /** Flex rows only. */
  wrap?: boolean;
  /** Flex rows only: draws the children in the opposite order. */
  reverse?: boolean;
  /** As many equal columns as fit, each at least `minColWidth` wide. */
  autoFit?: boolean;
  /** Narrowest column of `autoFit`, in points. */
  minColWidth?: number;
  /** Spans follow the row's own width instead of the window's, for a row in a side column or a split pane. */
  container?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

const isCol = (child: ReactElement): child is ReactElement<ColProps> => child.type === Col;

/** The span for a width: the widest breakpoint that is set wins. */
function spanAt(width: number, breakpoint: Theme["breakpoint"], { span, spanSm, spanMd, spanLg, spanXl }: ColProps): ColSpan {
  return (width >= breakpoint.xl ? spanXl : undefined)
    ?? (width >= breakpoint.lg ? spanLg : undefined)
    ?? (width >= breakpoint.md ? spanMd : undefined)
    ?? (width >= breakpoint.sm ? spanSm : undefined)
    ?? span ?? "auto";
}

export function Row({
  mode = "grid", cols = 12, gap = "md", colGap = gap, rowGap = gap, align, justify, wrap = false, reverse = false,
  autoFit = false, minColWidth, container = false, style, children, ...props
}: RowProps) {
  const theme = useTheme();
  const window = useWindowDimensions();
  const across = theme.layout[ROW_GAP[colGap]];
  const between = theme.layout[ROW_GAP[rowGap]];
  const order = (child: ReactElement) => (isCol(child) ? child.props.order ?? 0 : 0);
  const list = listChildren(children).sort((a, b) => order(a) - order(b));

  if (mode === "flex") {
    return (
      <RowContext.Provider value="flex">
        <View
          {...props}
          style={[
            {
              width: "100%",
              flexDirection: reverse ? "row-reverse" : "row",
              flexWrap: wrap ? "wrap" : "nowrap",
              columnGap: across,
              rowGap: between,
              alignItems: align ? ALIGN[align] : undefined,
              justifyContent: justify ? JUSTIFY[justify] : undefined,
            },
            style,
          ]}
        >
          {list}
        </View>
      </RowContext.Provider>
    );
  }

  const stretched = align === undefined || align === "stretch";
  const cellsAt = (width: number) => list.map((child) => {
    if (!isCol(child)) return { span: 1, node: stretched ? fillCell(child) : child };
    const span = autoFit ? 1 : spanAt(width, theme.breakpoint, child.props);
    return {
      span: span === "full" ? Infinity : span === "auto" ? 1 : span,
      start: autoFit ? undefined : child.props.start,
      align: child.props.align ? ALIGN[child.props.align] : undefined,
      node: child,
    };
  });
  return (
    <RowContext.Provider value="grid">
      <Tracks
        {...props}
        style={style}
        cells={container && !autoFit ? cellsAt : cellsAt(window.width)}
        cols={autoFit ? { min: minColWidth ?? theme.layout.rowMinCol } : cols}
        colGap={across}
        rowGap={between}
        align={align ? ALIGN[align] : undefined}
        justify={justify ? JUSTIFY[justify] : undefined}
      />
    </RowContext.Provider>
  );
}
