import { createFormatter, formatChange, type ChartFormat } from "@virtari-packages/native-charts-core";
import { ContentStyleContext, directionProps, springLaws, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import IconArrowDownRight from "@tabler/icons-react-native/IconArrowDownRight";
import IconArrowUpRight from "@tabler/icons-react-native/IconArrowUpRight";
import IconMinus from "@tabler/icons-react-native/IconMinus";
import { useEffect, useMemo, useRef, useState } from "react";
import { Text, View, type StyleProp, type TextProps, type TextStyle, type ViewProps } from "react-native";
import { useChartStyles } from "./Charts.tokens";

export interface ChartValueProps extends Omit<TextProps, "children"> {
  value: number;
  format?: ChartFormat;
  locale?: string;
  style?: StyleProp<TextStyle>;
}

const { omega, zeta } = springLaws.quick;

/** A number that runs to its new value. Screen readers only get the final one. */
export function ChartValue({ value, format, locale, style, ...props }: ChartValueProps) {
  const styles = useChartStyles();
  const reduced = useReducedMotion();
  const write = useMemo(() => createFormatter(format, locale), [format, locale]);
  const [shown, setShown] = useState(value);
  const spring = useRef({ x: value, v: 0 });

  useEffect(() => {
    if (reduced || !Number.isFinite(value) || !Number.isFinite(spring.current.x)) {
      spring.current = { x: value, v: 0 };
      setShown(value);
      return;
    }
    if (spring.current.x === value) return;
    /* Middle frames keep the decimals of the target, so digits do not jump in and out. */
    const factor = 10 ** Math.min((String(value).split(".")[1] ?? "").length, 4);
    const range = Math.abs(value - spring.current.x);
    let last = performance.now();
    let frame = 0;
    const step = (now: number) => {
      const body = spring.current;
      for (let left = Math.min(0.064, Math.max(0, (now - last) / 1000)); left > 0; left -= 0.004) {
        const dt = Math.min(left, 0.004);
        body.v += (omega * omega * (value - body.x) - 2 * zeta * omega * body.v) * dt;
        body.x += body.v * dt;
      }
      last = now;
      if (Math.abs(value - body.x) < range * 0.002) {
        spring.current = { x: value, v: 0 };
        setShown(value);
        return;
      }
      setShown(Math.round(body.x * factor) / factor);
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);

  return <Text {...props} accessibilityLabel={write(value)} style={[styles.value, style]}>{write(shown)}</Text>;
}

export interface ChartDeltaProps extends ViewProps {
  /** Relative change: 0.12 is +12%. Null shows a dash. */
  change: number | null;
  /** Set for measures where less is better, such as cost or latency. */
  lowerIsBetter?: boolean;
  locale?: string;
}

/** A signed change. The arrow follows the direction and the color follows good or bad. */
export function ChartDelta({ change, lowerIsBetter, locale, style, ...props }: ChartDeltaProps) {
  const { color } = useTheme();
  const styles = useChartStyles();
  const rounded = Math.round((change ?? 0) * 1000);
  const [background, ink] = rounded === 0
    ? [color.surfaceHover, color.textMuted]
    : rounded > 0 !== !!lowerIsBetter ? [color.successBg, color.successText] : [color.dangerBg, color.dangerText];
  return (
    <View accessible accessibilityLabel={formatChange(change, locale)} {...directionProps("ltr")} {...props} style={[styles.delta, { direction: "ltr", backgroundColor: background }, style]}>
      <ContentStyleContext.Provider value={{ color: ink }}>
        <Icon icon={rounded > 0 ? IconArrowUpRight : rounded < 0 ? IconArrowDownRight : IconMinus} size={14} stroke={2.25} />
      </ContentStyleContext.Provider>
      <Text style={[styles.deltaText, { color: ink }]}>{formatChange(change, locale)}</Text>
    </View>
  );
}
