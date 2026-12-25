import { Children, cloneElement, isValidElement, useEffect, useMemo, useState, type ReactElement, type ReactNode, type Ref } from "react";
import { StyleSheet, View, useWindowDimensions, type LayoutChangeEvent, type ViewProps } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue, withDelay } from "react-native-reanimated";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconX from "@tabler/icons-react-native/IconX";
import { BaseText, ContentStyleContext, useDirection, useReducedMotion, useTheme, useCorner, CornerInside } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { composeHandlers, fadeTo, springTo, type ViewRef } from "@virtari-packages/native-utils";
import {
  CONNECTOR_MIN, ENTER, RING, STEPPER_SIZES, indicatorPaint, stepperPaint, travelDelays,
  type StepperAnimation, type StepperLine, type StepperOrientation, type StepperSize, type StepperStepStatus, type StepperTone, type StepperVariant,
} from "./Stepper.tokens";
import { STATUS_LABELS, StepperContext, useStepperContext } from "./context";

export interface StepperProps extends Omit<ViewProps, "ref" | "role" | "children"> {
  /** Index of the current step, from 0. Pass the number of steps when all are done. */
  activeStep: number;
  orientation?: StepperOrientation;
  /** A horizontal stepper narrower than this many points lays out vertically. About 80 per step keeps labels readable. */
  collapseAt?: number;
  size?: StepperSize;
  variant?: StepperVariant;
  tone?: StepperTone;
  /** How the steps arrive when the stepper first appears. */
  animation?: StepperAnimation;
  line?: StepperLine;
  /** Spoken after each step's label, in the app's language. */
  statusLabels?: Partial<Record<StepperStepStatus, string>>;
  children: ReactNode;
  ref?: Ref<ViewRef>;
}

export function Stepper({
  activeStep, orientation: wanted = "horizontal", collapseAt, size = "md", variant = "default", tone = "primary", animation = "slide", line = "solid",
  statusLabels, accessibilityLabel = "Progress steps", style, onLayout, children, ref, ...props
}: StepperProps) {
  const theme = useTheme();
  // Its own width decides. Until that is known the window is the guess, so a phone starts out right.
  const window = useWindowDimensions();
  const [width, setWidth] = useState<number | null>(null);
  const orientation = wanted === "horizontal" && collapseAt !== undefined && (width ?? window.width) < collapseAt ? "vertical" : wanted;
  const steps = Children.toArray(children);
  const [moved, setMoved] = useState({ from: activeStep, to: activeStep });
  if (moved.to !== activeStep) setMoved({ from: moved.to, to: activeStep });
  const labels = useMemo(() => ({ ...STATUS_LABELS, ...statusLabels }), [statusLabels]);
  const context = useMemo(
    () => ({ activeStep, fromStep: moved.from, totalSteps: steps.length, orientation, size, variant, tone, animation, line, statusLabels: labels }),
    [activeStep, moved.from, steps.length, orientation, size, variant, tone, animation, line, labels],
  );
  return (
    <StepperContext.Provider value={context}>
      <View
        role="list"
        accessibilityLabel={accessibilityLabel}
        {...props}
        ref={ref}
        onLayout={collapseAt === undefined ? onLayout : composeHandlers(onLayout, (event: LayoutChangeEvent) => setWidth(event.nativeEvent.layout.width))}
        style={[orientation === "horizontal" ? styles.row : null, { gap: orientation === "horizontal" ? 0 : theme.space[1] }, style]}
      >
        {steps.map((child, index) => (isValidElement(child) ? cloneElement(child as ReactElement<StepperStepProps>, { index }) : child))}
      </View>
    </StepperContext.Provider>
  );
}

export interface StepperStepProps extends Omit<ViewProps, "ref" | "role"> {
  /** Set by `Stepper`. */
  index?: number;
  label: string;
  description?: string;
  /** Replaces the number, check or cross. */
  indicator?: ReactNode;
  /** Overrides the status worked out from `activeStep`. Use it for `error`. */
  status?: StepperStepStatus;
  ref?: Ref<ViewRef>;
}

const statusOf = (index: number, active: number): StepperStepStatus => (index < active ? "complete" : index === active ? "active" : "pending");

export function StepperStep({ index = 0, label, description, indicator, status: ownStatus, style, children, ref, ...props }: StepperStepProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  const { activeStep, fromStep, totalSteps, orientation, size, variant, tone, animation, line, statusLabels } = useStepperContext();
  const metrics = STEPPER_SIZES[size];
  const paint = stepperPaint(theme, variant, tone);
  const vertical = orientation === "vertical";
  const last = index === totalSteps - 1;
  const status = ownStatus ?? statusOf(index, activeStep);
  const delays = reduced ? null : travelDelays(index, fromStep, activeStep);

  // The drawing changes when progress reaches this step, not when the number changes.
  const [shown, setShown] = useState(status);
  useEffect(() => {
    if (!delays?.step) { setShown(status); return; }
    const timer = setTimeout(() => setShown(status), delays.step);
    return () => clearTimeout(timer);
  // The delays belong to this change of status.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [status]);

  const done = index < activeStep ? 1 : 0;
  const filled = useSharedValue(done);
  useEffect(() => {
    filled.value = withDelay(delays?.line ?? 0, springTo(done, done ? "settle" : "quick", reduced));
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [done, reduced]);
  const fill = useAnimatedStyle(() => (vertical ? { transform: [{ scaleY: filled.value }] } : { transform: [{ scaleX: filled.value }] }));

  const arrive = useSharedValue(animation === "none" || reduced ? 1 : 0);
  useEffect(() => {
    if (arrive.value === 1) return;
    arrive.value = withDelay(index * ENTER.stagger, animation === "fade" ? fadeTo(1, "slow") : springTo(1, "settle"));
  // Only when it first appears.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  const corner = useCorner(paint.card?.radius ?? 0);
  const entering = useAnimatedStyle(() => {
    const left = 1 - arrive.value;
    return {
      opacity: Math.min(1, arrive.value * 2),
      transform: animation === "slide" ? [{ translateY: left * ENTER.travel }] : animation === "scale" ? [{ scale: 1 - left * 0.06 }] : [],
    };
  });

  const current = shown === "active";
  const dashed = line === "dashed";
  const connector = last ? null : (
    <View
      style={[
        styles.connector,
        vertical
          ? { width: metrics.connector, minHeight: CONNECTOR_MIN, marginVertical: theme.space[2] }
          : { height: metrics.connector, marginHorizontal: theme.space[2] },
        { borderRadius: theme.radius.full, backgroundColor: dashed ? "transparent" : paint.line },
        dashed ? { borderStyle: "dashed", borderColor: paint.line, [vertical ? "borderStartWidth" : "borderTopWidth"]: metrics.connector, borderRadius: 0 } : null,
      ]}
    >
      <Animated.View
        style={[
          StyleSheet.absoluteFill,
          dashed ? { top: -metrics.connector, start: vertical ? -metrics.connector : 0 } : null,
          { borderRadius: theme.radius.full, backgroundColor: paint.lineDone, transformOrigin: vertical ? "top" : rtl ? "right" : "left" },
          fill,
        ]}
      />
    </View>
  );

  return (
    <Animated.View
      role="listitem"
      accessible
      accessibilityLabel={[label, statusLabels[status], description].filter(Boolean).join(", ")}
      aria-current={status === "active" ? "step" : undefined}
      {...props}
      ref={ref}
      style={[vertical ? styles.stepRow : styles.stepColumn, vertical ? { gap: theme.space[3] } : null, style, entering]}
    >
      <View style={vertical ? styles.rail : styles.header}>
        <StepperIndicator index={index} status={shown}>{indicator}</StepperIndicator>
        {connector}
      </View>
      <View
        style={[
          vertical ? styles.content : { marginTop: paint.contentOffset, paddingEnd: last ? 0 : theme.space[2] },
          { gap: theme.space[1] },
          vertical && !last ? { paddingBottom: paint.gap } : null,
          paint.card ? {
            padding: paint.card.padding, borderRadius: corner, borderWidth: 1,
            borderColor: current ? paint.card.borderCurrent : paint.card.border,
            backgroundColor: current ? paint.card.fillCurrent : paint.card.fill,
            marginEnd: vertical || last ? 0 : theme.space[2], marginBottom: vertical && !last ? paint.gap : 0, paddingBottom: paint.card.padding,
          } : null,
        ]}
      >
        <BaseText style={[theme.type(metrics.label, "semibold", "tight"), { color: paint.label }]}>{label}</BaseText>
        {description ? <BaseText style={[theme.type(metrics.description, "normal"), { color: paint.description }]}>{description}</BaseText> : null}
        {paint.card ? <CornerInside outer={corner} gap={paint.card.padding + 1}>{children}</CornerInside> : children}
      </View>
    </Animated.View>
  );
}

export interface StepperIndicatorProps extends Omit<ViewProps, "ref"> {
  index?: number;
  status?: StepperStepStatus;
  ref?: Ref<ViewRef>;
}

/** The circle of a step. Without children it shows the number, a check when complete and a cross on error. */
export function StepperIndicator({ index = 0, status = "pending", style, children, ref, ...props }: StepperIndicatorProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const { size, variant, tone } = useStepperContext();
  const metrics = STEPPER_SIZES[size];
  const paint = indicatorPaint(theme, variant, tone, status);
  const content = useMemo(
    () => ({ color: paint.ink, ownsIcons: true, iconSize: metrics.icon, text: theme.type(metrics.number, "semibold", 1.2) }),
    [paint.ink, metrics, theme],
  );

  // It lands with a small bounce each time its status changes.
  const land = useSharedValue(1);
  const [seen, setSeen] = useState(status);
  useEffect(() => {
    if (seen === status) return;
    setSeen(status);
    if (reduced) return;
    land.value = 0.82;
    land.value = springTo(1, status === "pending" ? "quick" : "bud");
  }, [land, reduced, seen, status]);
  const landing = useAnimatedStyle(() => ({ transform: [{ scale: land.value }] }));

  return (
    <Animated.View
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      {...props}
      ref={ref}
      style={[
        styles.indicator,
        {
          width: metrics.indicator, height: metrics.indicator, borderRadius: theme.radius.full, borderWidth: 1,
          backgroundColor: paint.fill, borderColor: paint.border,
          boxShadow: [paint.ring ? `0px 0px 0px ${RING}px ${paint.ring}` : null, paint.shadow].filter(Boolean).join(", ") || undefined,
        },
        style,
        landing,
      ]}
    >
      <ContentStyleContext.Provider value={content}>
        {children ?? (status === "complete" ? <Icon icon={IconCheck} stroke={2.5} /> : status === "error" ? <Icon icon={IconX} stroke={2.5} /> : <BaseText maxFontSizeMultiplier={1.3}>{index + 1}</BaseText>)}
      </ContentStyleContext.Provider>
    </Animated.View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "flex-start" },
  stepColumn: { flex: 1, minWidth: 0 },
  stepRow: { flexDirection: "row", alignItems: "stretch" },
  header: { flexDirection: "row", alignItems: "center" },
  rail: { alignItems: "center" },
  connector: { flex: 1 },
  content: { flex: 1, minWidth: 0 },
  indicator: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
});
