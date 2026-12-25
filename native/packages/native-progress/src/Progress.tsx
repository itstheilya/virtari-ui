import { useEffect, useRef, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, type SharedValue } from "react-native-reanimated";
import { BaseText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { Bar } from "./Bar";
import { BAR_HEIGHTS, RINGS, TIMES, progressPaint, type ProgressAnimation, type ProgressColor, type ProgressShape, type ProgressSize, type ProgressVariant } from "./Progress.tokens";
import { Ring } from "./Ring";
import { useLoop } from "./useLoop";

export interface ProgressProps extends Omit<ViewProps, "ref" | "children" | "style"> {
  /** How much is done. Leave out, or pass null, while it is not known. */
  value?: number | null;
  /** The value that means done. */
  max?: number;
  /** A bar, or a ring with its number inside. */
  shape?: ProgressShape;
  /** An intent, or any color string. */
  color?: ProgressColor | (string & {});
  /** `striped` needs a bar. */
  variant?: ProgressVariant;
  /** Thickness of a bar, or the size of a ring. */
  size?: ProgressSize;
  /** Keeps a determinate bar alive while the value stands still. True means `pulse`. It stops when done. */
  animated?: boolean | ProgressAnimation;
  /** Shows the value: after a bar, or inside a ring from `md` up. */
  showLabel?: boolean;
  /** Words for the value, shown and read. Default: a rounded percentage. */
  getValueLabel?: (value: number, max: number) => string;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

const percentage = (value: number, max: number) => `${Math.round((value / max) * 100)}%`;

export function Progress({
  value, max: wantedMax = 100, shape = "linear", color = "primary", variant = "solid", size = "md", animated = false,
  showLabel = false, getValueLabel = percentage, style, ref, ...props
}: ProgressProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const max = wantedMax > 0 ? wantedMax : 100;
  const known = typeof value === "number" && Number.isFinite(value);
  const now = known ? Math.min(max, Math.max(0, value)) : 0;
  const part = known ? now / max : null;
  const words = known ? getValueLabel(now, max) : undefined;
  const paint = progressPaint(theme, color);
  const lively = animated && part !== 1 ? (animated === true ? "pulse" : animated) : null;
  const pulse = useLoop(!!lively && !reduced && (lively === "glow" || known), TIMES.pulse, { swing: true });

  if (process.env.NODE_ENV !== "production" && !props.accessibilityLabel && !props["aria-label"] && !props.accessibilityLabelledBy && !props["aria-labelledby"]) {
    console.warn("Virtari Progress: say what is progressing with accessibilityLabel.");
  }

  // Every step read out would never stop talking, so a reader hears the end only, on iOS and Android alike.
  const done = part === 1;
  const wasDone = useRef(done);
  const name = props.accessibilityLabel ?? props["aria-label"];
  useEffect(() => {
    if (done && !wasDone.current) AccessibilityInfo.announceForAccessibility([name, words].filter(Boolean).join(", "));
    wasDone.current = done;
  }, [done, name, words]);

  const ring = shape === "circular" ? RINGS[size] : null;
  const height = BAR_HEIGHTS[size];
  const box = ring ? { width: ring.side, height: ring.side } : { height, flexGrow: 1, flexShrink: 1 };
  const label = showLabel && words !== undefined;

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityValue={known ? { min: 0, max: Math.round(max), now: Math.round(now), text: words } : undefined}
      accessibilityState={{ busy: part !== 1 }}
      {...props}
      ref={ref}
      style={[ring ? null : [styles.row, { gap: theme.space[2] }], style]}
    >
      <View style={box}>
        {lively === "glow" ? <Glow pulse={pulse} color={paint.fill} radius={theme.radius.full} /> : null}
        <Pulse pulse={pulse} active={lively === "pulse" && known} style={StyleSheet.absoluteFill}>
          {ring
            ? <Ring part={part} side={ring.side} stroke={ring.stroke} gradient={variant === "gradient"} paint={paint} />
            : <Bar part={part} height={height} variant={variant} paint={paint} />}
        </Pulse>
        {ring?.text && label ? (
          <View pointerEvents="none" style={styles.inside}>
            <BaseText aria-hidden numberOfLines={1} maxFontSizeMultiplier={1.2} style={[theme.type(ring.text, "semibold", "none"), styles.number, { color: theme.color.text }]}>{words}</BaseText>
          </View>
        ) : null}
      </View>
      {!ring && label ? (
        <BaseText aria-hidden style={[theme.type("xs", "medium"), styles.number, styles.after, { color: theme.color.textMuted }]}>{words}</BaseText>
      ) : null}
    </View>
  );
}

function Pulse({ pulse, active, style, children }: { pulse: SharedValue<number>; active: boolean; style: StyleProp<ViewStyle>; children: ReactNode }) {
  const fade = useAnimatedStyle(() => ({ opacity: active ? 1 - 0.35 * pulse.value : 1 }));
  return <Animated.View style={[style, fade]}>{children}</Animated.View>;
}

function Glow({ pulse, color, radius }: { pulse: SharedValue<number>; color: string; radius: number }) {
  const breathe = useAnimatedStyle(() => ({ opacity: 0.45 + 0.55 * pulse.value }));
  return <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, boxShadow: `0px 0px 14px 1px ${withAlpha(color, 0.7)}` }, breathe]} />;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", alignSelf: "stretch" },
  inside: { ...StyleSheet.absoluteFill, alignItems: "center", justifyContent: "center" },
  number: { fontVariant: ["tabular-nums"] },
  after: { minWidth: 34, textAlign: "right" },
});
