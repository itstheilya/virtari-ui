import type { ChartFormat } from "@virtari-packages/native-charts-core";
import type { ReactNode } from "react";
import { Text, View } from "react-native";
import { ChartValue } from "./ChartValue";
import { useChartStyles } from "./Charts.tokens";

/** The number in the middle of a donut, a set of rings or a gauge. */
export function CenterValue({ value, caption, format, locale, top = 0, bottom = 0, large }: {
  value: number; caption?: ReactNode; format?: ChartFormat; locale?: string; top?: number; bottom?: number; large?: boolean;
}) {
  const styles = useChartStyles();
  return (
    <View accessibilityElementsHidden importantForAccessibility="no-hide-descendants" style={[styles.center, { top, bottom }]}>
      <ChartValue value={value} format={format} locale={locale} style={large ? styles.headlineValue : styles.centerValue} />
      {caption !== undefined && caption !== null ? <Text style={styles.centerCaption}>{caption}</Text> : null}
    </View>
  );
}
