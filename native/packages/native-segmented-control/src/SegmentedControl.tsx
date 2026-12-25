import type { ReactNode, Ref } from "react";
import { StyleSheet, type ViewProps } from "react-native";
import { useFieldControl, useTheme, type Direction, type FieldControlProps } from "@virtari-packages/native-core";
import { SelectionRoot, TabsList, TabsTrigger, type TabsTriggerProps } from "@virtari-packages/native-tabs";
import type { ViewRef } from "@virtari-packages/native-utils";
import { SEGMENTED_SIZES, SEGMENTED_VARIANT, type SegmentedControlSize } from "./SegmentedControl.tokens";

export interface SegmentedControlProps extends Omit<ViewProps, "ref" | "role">, Pick<FieldControlProps, "disabled" | "readOnly"> {
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** The whole control is `md`, 44 points, on touch. */
  size?: SegmentedControlSize;
  /** Fills the row, with equal segments, up to 640 points unless `style` sets a width. */
  fullWidth?: boolean;
  orientation?: "horizontal" | "vertical";
  dir?: Direction;
  /** The selection can be picked up and dragged to another segment. Default true. */
  draggable?: boolean;
  ref?: Ref<ViewRef>;
}

/** One choice out of two to five, all visible. A radio group to assistive technology. */
export function SegmentedControl({
  value, defaultValue, onValueChange, size = "md", fullWidth = false, orientation = "horizontal", dir, draggable = true,
  disabled, readOnly, accessibilityLabel, accessibilityLabelledBy, accessibilityHint, style, children, ref, ...props
}: SegmentedControlProps) {
  const field = useFieldControl({ disabled, readOnly, accessibilityLabel, accessibilityLabelledBy, accessibilityHint });
  const theme = useTheme();
  // Segments a third of a tablet wide are hard to read as one control. A width from the consumer is kept.
  const own = StyleSheet.flatten(style);
  const sized = own?.width !== undefined || own?.maxWidth !== undefined || own?.flex !== undefined || own?.flexGrow !== undefined;
  return (
    <SelectionRoot
      itemRole="radio"
      value={value}
      defaultValue={defaultValue}
      onValueChange={onValueChange}
      orientation={orientation}
      dir={dir}
      disabled={field.disabled}
      readOnly={field.readOnly}
      style={fullWidth ? [styles.fill, sized ? null : { maxWidth: theme.layout.containerWidthSm }] : styles.hug}
    >
      <TabsList
        {...props}
        {...field.accessibilityProps}
        ref={ref}
        variant={SEGMENTED_VARIANT}
        size={SEGMENTED_SIZES[size]}
        fullWidth={fullWidth}
        draggable={draggable}
        style={style}
      >
        {children}
      </TabsList>
    </SelectionRoot>
  );
}

export interface SegmentedControlItemProps extends TabsTriggerProps {
  /** Shown before the label, in the label's color and size. */
  icon?: ReactNode;
}

export function SegmentedControlItem({ icon, children, ...props }: SegmentedControlItemProps) {
  return <TabsTrigger {...props}>{icon}{children}</TabsTrigger>;
}

const styles = StyleSheet.create({
  fill: { alignSelf: "stretch" },
  hug: { alignSelf: "flex-start", maxWidth: "100%" },
});
