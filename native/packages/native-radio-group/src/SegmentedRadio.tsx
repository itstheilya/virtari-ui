import { useContext, useEffect, useMemo, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type ViewProps } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import Animated from "react-native-reanimated";
import { ContentStyleContext, ControlGlass, controlText, innerRadius, useControlGlass, useTheme } from "@virtari-packages/native-core";
import { choiceWords } from "@virtari-packages/native-checkbox";
import { Pressable } from "@virtari-packages/native-primitives";
import { TravelDrop, useTravel } from "@virtari-packages/native-travel";
import { composeHandlers, type ViewRef } from "@virtari-packages/native-utils";
import { useGroupName, useRadio, useRadioValue, type RadioGroupItemProps, type RadioValueProps } from "./RadioGroup";
import { SEGMENTED_SIZES, SEGMENT_INSET, segmentedPaint, segmentedRadius } from "./RadioGroup.tokens";
import { RadioGroupContext, SegmentedContext, type RadioSize } from "./context";

export type SegmentedRadioSize = RadioSize;
export interface SegmentedRadioProps extends Omit<ViewProps, "role" | "ref">, RadioValueProps {
  size?: SegmentedRadioSize;
  error?: boolean;
  orientation?: "horizontal" | "vertical";
  /** Pick the tile up and drag it to another segment. Default true. */
  draggable?: boolean;
  ref?: Ref<ViewRef>;
}

/** Two to five short choices in one bar. Segments share its width equally. */
export function SegmentedRadio({ value, defaultValue, onValueChange, disabled, readOnly, size = "md", error, orientation = "horizontal", draggable = true, accessibilityLabel, style, children, ref, ...props }: SegmentedRadioProps) {
  const theme = useTheme();
  const context = useRadioValue({ value, defaultValue, onValueChange, disabled, readOnly, error, size });
  const vertical = orientation === "vertical";
  const travel = useTravel({ value: context.value, onSelect: context.select, orientation, draggable: draggable && !context.disabled && !context.readOnly });
  const over = travel.hot ?? context.value;
  const glass = useControlGlass();
  const segments = useMemo(() => ({ travel, over, vertical, glass }), [travel, over, vertical, glass]);
  const paint = segmentedPaint(theme, glass);
  const radius = segmentedRadius(theme, size, glass && !vertical);
  const tile = innerRadius(radius, SEGMENT_INSET);
  return (
    <RadioGroupContext.Provider value={context}>
      <SegmentedContext.Provider value={segments}>
        <GestureDetector gesture={travel.gesture} touchAction={vertical ? "pan-x" : "pan-y"}>
          <View
            {...useGroupName(accessibilityLabel)}
            {...props}
            ref={ref}
            role="radiogroup"
            style={[
              { flexDirection: vertical ? "column" : "row", padding: SEGMENT_INSET, borderRadius: radius, backgroundColor: paint.track },
              style,
            ]}
          >
            {glass ? <ControlGlass radius={radius} /> : null}
            <View pointerEvents="none" style={[StyleSheet.absoluteFill, { direction: "ltr" }]}>
              <Animated.View style={[{ borderRadius: tile, backgroundColor: paint.tile }, paint.shadow ? { boxShadow: paint.shadow } : null, travel.indicatorStyle]} />
            </View>
            {children}
            {/* Over the track, so the edge does not shift what is measured inside it. Glass has a rim of its own. */}
            {glass && !context.error ? null : (
              <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, borderWidth: 1, borderColor: context.error ? theme.color.dangerSolid : theme.color.border }]} />
            )}
            <TravelDrop travel={travel} radius={tile} />
          </View>
        </GestureDetector>
      </SegmentedContext.Provider>
    </RadioGroupContext.Provider>
  );
}

export interface SegmentedRadioItemProps extends Omit<RadioGroupItemProps, "size" | "error"> {
  children?: ReactNode;
}

/** A segment. It must be a direct child of `SegmentedRadio`, because the tile is placed from its measured box. */
export function SegmentedRadioItem({ children, onLayout, ...props }: SegmentedRadioItemProps) {
  const theme = useTheme();
  const segments = useContext(SegmentedContext);
  if (!segments) throw new Error("Virtari SegmentedRadioItem must be inside SegmentedRadio.");
  const { travel, over, vertical, glass } = segments;
  const { value } = props;
  const { size, pressable } = useRadio("SegmentedRadioItem", props, choiceWords({ label: children }));
  const metrics = SEGMENTED_SIZES[size];
  const { removeItem } = travel;
  useEffect(() => () => removeItem(value), [removeItem, value]);
  // Only primary ink reads on glass.
  const ink = over === value || glass ? theme.color.text : theme.color.textMuted;
  const content = useMemo(() => ({ color: ink, ownsIcons: true, iconSize: metrics.icon, text: theme.type(metrics.text, "medium") }), [ink, metrics, theme]);
  const guarded = travel.onItemPress(value);
  return (
    <Pressable
      {...pressable}
      onPress={(event) => { props.onPress?.(event); if (!event?.defaultPrevented) guarded(); }}
      onLayout={composeHandlers(onLayout, travel.onItemLayout(value, Boolean(pressable.disabled)))}
      radius={innerRadius(segmentedRadius(theme, size, glass && !vertical), SEGMENT_INSET)}
      ringInset
      style={[
        styles.item,
        vertical ? null : styles.share,
        {
          minHeight: theme.size[metrics.height] - SEGMENT_INSET * 2,
          paddingHorizontal: theme.space[metrics.padding],
          paddingVertical: theme.space[1],
          gap: theme.spacing.gapIcon,
        },
        pressable.disabled ? { opacity: theme.opacity.disabled } : null,
        props.style,
      ]}
    >
      <ContentStyleContext.Provider value={content}>{controlText(children, { style: styles.label })}</ContentStyleContext.Provider>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  item: { flexDirection: "row", alignItems: "center", justifyContent: "center" },
  share: { flexGrow: 1, flexShrink: 1, flexBasis: 0 },
  label: { flexShrink: 1, textAlign: "center" },
});
