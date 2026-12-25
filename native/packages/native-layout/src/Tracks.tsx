import { createContext, useContext, useState, type ReactElement, type ReactNode, type Ref } from "react";
import { View, useWindowDimensions, type DimensionValue, type LayoutChangeEvent, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import type { ViewRef } from "@virtari-packages/native-utils";
import { fitTracks, placeItems, type Item } from "./placement";

export interface Cell extends Item { node: ReactElement; align?: ViewStyle["alignSelf"] }

/** How wide the box around is expected to be before anything is measured. Null at the top, where the window is the guess. */
export const WidthContext = createContext<number | null>(null);
/** The window, or the nearest layout box that knows its width. */
export function useWidthGuess(): number {
  const window = useWindowDimensions();
  return useContext(WidthContext) ?? window.width;
}
/** Narrows the guess for what is inside a box with a widest size and side padding, so the first frame is already right. */
export function WidthGuess({ max, inset, children }: { max?: DimensionValue; inset: number; children: ReactNode }) {
  const outer = useWidthGuess();
  return <WidthContext.Provider value={Math.max(0, (typeof max === "number" ? Math.min(outer, max) : outer) - inset * 2)}>{children}</WidthContext.Provider>;
}

interface TracksProps extends Omit<ViewProps, "ref" | "children"> {
  /** A function gets the row's own width: measured, and before that the guess. */
  cells: Cell[] | ((width: number) => Cell[]);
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
export function Tracks({ cells: given, cols, colGap, rowGap, align, justify, style, ...props }: TracksProps) {
  const guess = useWidthGuess();
  const [measured, setMeasured] = useState<number | null>(null);
  const width = measured ?? guess;
  const cells = typeof given === "function" ? given(width) : given;
  const count = typeof cols === "number" ? cols : fitTracks(width, cols.min, colGap, cells.length);
  const places = placeItems(cells, count);
  const measure = (event: LayoutChangeEvent) => setMeasured(event.nativeEvent.layout.width - colGap);
  return (
    <View {...props} style={[{ width: "100%" }, style]}>
      <View
        onLayout={typeof cols === "number" && typeof given !== "function" ? undefined : measure}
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
              <WidthContext.Provider value={Math.max(0, ((width + colGap) * span) / count - colGap)}>{node}</WidthContext.Provider>
            </View>
          );
        })}
      </View>
    </View>
  );
}
