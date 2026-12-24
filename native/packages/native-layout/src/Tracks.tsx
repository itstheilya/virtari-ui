import type { ReactElement, Ref } from "react";
import { useState } from "react";
import { View, useWindowDimensions, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import type { ViewRef } from "@virtari-packages/native-utils";
import { fitTracks, placeItems, type Item } from "./placement";

export interface Cell extends Item { node: ReactElement; align?: ViewStyle["alignSelf"] }

interface TracksProps extends Omit<ViewProps, "ref" | "children"> {
  cells: Cell[];
  cols: number | { min: number };
  colGap: number;
  rowGap: number;
  align?: ViewStyle["alignItems"];
  justify?: ViewStyle["justifyContent"];
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/* Rounded down, so a full line never adds up to more than its width and wraps. */
const share = (tracks: number, cols: number) => `${Math.floor((tracks / cols) * 1e6) / 1e4}%` as const;

/**
 * Equal columns out of flexbox. Every cell carries half a gap on each side and the
 * line reaches out by as much, so widths are plain percentages and right on the first frame.
 */
export function Tracks({ cells, cols, colGap, rowGap, align, justify, style, ...props }: TracksProps) {
  const window = useWindowDimensions();
  const [width, setWidth] = useState<number | null>(null);
  const count = typeof cols === "number" ? cols : fitTracks(width ?? window.width, cols.min, colGap, cells.length);
  const places = placeItems(cells, count);
  const measure = (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width - colGap);
  return (
    <View {...props} style={[{ width: "100%" }, style]}>
      <View
        onLayout={typeof cols === "number" ? undefined : measure}
        style={{ flexDirection: "row", flexWrap: "wrap", marginHorizontal: -colGap / 2, rowGap, alignItems: align, justifyContent: justify }}
      >
        {cells.map(({ node, align: own }, index) => {
          const { span, before, after } = places[index]!;
          return (
            <View
              key={node.key}
              style={{
                width: share(span, count),
                marginStart: before ? share(before, count) : undefined,
                marginEnd: after ? share(after, count) : undefined,
                paddingHorizontal: colGap / 2,
                alignSelf: own,
              }}
            >
              {node}
            </View>
          );
        })}
      </View>
    </View>
  );
}
