import { Children, isValidElement, useState, type ReactNode, type Ref } from "react";
import { View, type ViewProps } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import { composeHandlers, type ViewRef } from "@virtari-packages/native-utils";
import { FIELD_LAYOUT, fieldTokens } from "./Fieldset.tokens";

export interface FieldGridProps extends Omit<ViewProps, "ref"> {
  /** Most columns. Fewer are used while a column would be narrower than `minColumnWidth`. Default 2. */
  columns?: number;
  /** Narrowest a column may get, in points. Default 240. */
  minColumnWidth?: number;
  ref?: Ref<ViewRef>;
}

/** How many columns of at least `min` fit in `width` with `gap` between them, up to `most`. */
export const columnsThatFit = (width: number, min: number, gap: number, most: number) =>
  Math.max(1, Math.min(Math.floor(most), Math.floor((width + gap) / (min + gap))));

/**
 * Fields side by side when there is room, in one column when there is not. It goes
 * by its own width, so it is right in a split view and in a narrow column of a tablet.
 * Wrap a child in `FieldSpan` to give it the whole row.
 */
export function FieldGrid({ columns = 2, minColumnWidth = FIELD_LAYOUT.column, style, children, onLayout, ref, ...props }: FieldGridProps) {
  const gap = fieldTokens(useTheme()).sideGap;
  const [width, setWidth] = useState(0);
  const count = width ? columnsThatFit(width, minColumnWidth, gap, columns) : 1;
  // Whole points, so a rounded-up cell never pushes the last one of a row to the next.
  const cell = count > 1 ? Math.floor((width - gap * (count - 1)) / count) : "100%";
  return (
    <View
      {...props}
      ref={ref}
      onLayout={composeHandlers(onLayout, (event) => setWidth(event.nativeEvent.layout.width))}
      style={[{ flexDirection: "row", flexWrap: "wrap", alignItems: "flex-start", gap }, style]}
    >
      {Children.toArray(children).map((child, index) => (
        <View key={isValidElement(child) && child.key != null ? child.key : index} style={{ width: isValidElement(child) && child.type === FieldSpan ? "100%" : cell }}>{child}</View>
      ))}
    </View>
  );
}

/** A child of `FieldGrid` that takes the whole row, such as a street address above city and postcode. */
export function FieldSpan({ children }: { children?: ReactNode }) {
  return <>{children}</>;
}
