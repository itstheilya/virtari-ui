import { Surface, directionProps, useDirection, useTheme } from "@virtari-packages/native-core";
import { Text } from "@virtari-packages/native-text";
import { springTo } from "@virtari-packages/native-utils";
import { useEffect, type ReactNode } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, type SharedValue } from "react-native-reanimated";
import { Swatch } from "./ChartFrame";
import { CHART, useChartStyles } from "./Charts.tokens";
import { useGlide } from "./motion";

export interface TipRow {
  key: string;
  label: string;
  value: string;
  color?: string;
  dashed?: boolean;
}

/** The floating panel. Values lead, because they are what people came for. */
export function TipPanel({ title, rows, footer }: { title?: string; rows: readonly TipRow[]; footer?: ReactNode }) {
  const theme = useTheme();
  const styles = useChartStyles();
  const direction = useDirection();
  return (
    <Surface role="overlay" radius={theme.radius.control} style={[styles.tip, { direction }]} {...directionProps(direction)}>
      {title ? <Text style={styles.tipTitle}>{title}</Text> : null}
      {rows.map((row) => (
        <View key={row.key} style={styles.tipRow}>
          {row.color ? <Swatch color={row.color} marker="line" dashed={row.dashed} /> : null}
          {row.label ? <Text style={styles.tipLabel}>{row.label}</Text> : null}
          <Text style={styles.tipValue}>{row.value}</Text>
        </View>
      ))}
      {footer ? <View style={styles.tipFooter}><Text style={styles.tipValue}>{footer}</Text></View> : null}
    </Surface>
  );
}

export interface TipSpot {
  /** The point the panel belongs to, inside the plot. */
  x: SharedValue<number>;
  y: SharedValue<number>;
}

/**
 * Keeps the panel above the finger and inside the plot. Without room above, it
 * moves to the emptier side, so the finger never covers it.
 */
export function FloatingTip({ spot, width, reduced, children }: { spot: TipSpot; width: number; reduced: boolean; children: ReactNode }) {
  const box = useSharedValue({ width: 0, height: 0 });
  const grown = useSharedValue(reduced ? 1 : 0.86);
  useEffect(() => { grown.value = springTo(1, "slide", reduced); }, [grown, reduced]);
  const style = useAnimatedStyle(() => {
    const { width: w, height: h } = box.value;
    const x = spot.x.value;
    const above = spot.y.value - h - CHART.tipGap;
    const beside = above < -CHART.tipGap;
    const right = x + CHART.tipGap + w <= width || x < width / 2;
    const left = beside ? (right ? x + CHART.tipGap : x - CHART.tipGap - w) : x - w / 2;
    return {
      opacity: w ? 1 : 0,
      transform: [
        { translateX: Math.max(0, Math.min(width - w, left)) },
        { translateY: beside ? 0 : above },
        { scale: grown.value },
      ],
    };
  });
  return (
    <Animated.View
      pointerEvents="none" accessibilityElementsHidden importantForAccessibility="no-hide-descendants"
      style={[{ position: "absolute", left: 0, top: 0, zIndex: 2 }, style]}
      onLayout={(event) => { box.value = event.nativeEvent.layout; }}
    >
      {children}
    </Animated.View>
  );
}

export interface TipState {
  x: number;
  y: number;
  title?: string;
  rows: readonly TipRow[];
}

/** For charts whose marks are touched one by one. */
export function MarkTip({ tip, width, reduced }: { tip: TipState | null; width: number; reduced: boolean }) {
  return tip ? <PlacedTip tip={tip} width={width} reduced={reduced} /> : null;
}

function PlacedTip({ tip, width, reduced }: { tip: TipState; width: number; reduced: boolean }) {
  const x = useGlide(tip.x);
  const y = useGlide(tip.y);
  return <FloatingTip spot={{ x, y }} width={width} reduced={reduced}><TipPanel title={tip.title} rows={tip.rows} /></FloatingTip>;
}
