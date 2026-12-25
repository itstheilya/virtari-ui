import { Children, createContext, isValidElement, useContext, useEffect, useMemo, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import IconAlertTriangle from "@tabler/icons-react-native/IconAlertTriangle";
import IconCircleCheck from "@tabler/icons-react-native/IconCircleCheck";
import IconExclamationCircle from "@tabler/icons-react-native/IconExclamationCircle";
import IconInfoCircle from "@tabler/icons-react-native/IconInfoCircle";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, controlText, readableText, useTheme, useCorner } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Collapse, Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { Text, type TextProps } from "@virtari-packages/native-text";
import { composeHandlers, useEvent, withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { ALERT_ACTIONS_BESIDE, ALERT_SIZES, alertPaint, type AlertAppearance, type AlertPaint, type AlertSize, type AlertVariant } from "./Alert.tokens";

const GLYPHS = { info: IconInfoCircle, success: IconCircleCheck, warning: IconAlertTriangle, danger: IconExclamationCircle };
const SEVERITY: Record<AlertVariant, string> = { info: "Information", success: "Success", warning: "Warning", danger: "Error" };

interface AlertScope { variant: AlertVariant; size: AlertSize; paint: AlertPaint; severity: string; beside: boolean; indent: number }
const AlertContext = createContext<AlertScope | null>(null);
function useAlert(part: string): AlertScope {
  const alert = useContext(AlertContext);
  if (!alert) throw new Error(`Virtari ${part} belongs inside an Alert.`);
  return alert;
}

export interface AlertProps extends Omit<ViewProps, "ref"> {
  variant?: AlertVariant;
  size?: AlertSize;
  appearance?: AlertAppearance;
  /** Opens and closes the alert with a motion that moves what is below it along. Leave out for an alert that is simply there. */
  open?: boolean;
  /**
   * How it is read out when it appears. Danger interrupts, the others wait their turn.
   * Use `off` for a notice that belongs to the page.
   */
  live?: "assertive" | "polite" | "off";
  /** The word for the severity, read with the icon, in the app's language. */
  severityLabel?: string;
  ref?: Ref<ViewRef>;
}

export function Alert({ open, style, ...props }: AlertProps) {
  if (open === undefined) return <AlertBody {...props} style={style} />;
  return <Collapse open={open} style={style}><AlertBody {...props} /></Collapse>;
}

function AlertBody({
  variant = "info", size = "md", appearance = "soft", live = variant === "danger" ? "assertive" : "polite", severityLabel, style, children, onLayout, ref, ...props
}: Omit<AlertProps, "open">) {
  const theme = useTheme();
  const metrics = ALERT_SIZES[size];
  const paint = useMemo(() => alertPaint(theme, variant, appearance), [theme, variant, appearance]);
  const severity = severityLabel ?? SEVERITY[variant];
  // Actions go beside the words only while the alert itself is wide enough, wherever it sits on the screen.
  const parts = Children.toArray(children);
  const isActions = (child: ReactNode) => isValidElement(child) && child.type === AlertActions;
  const has = (type: unknown) => parts.some((child) => isValidElement(child) && child.type === type);
  const acts = parts.some(isActions);
  const [wide, setWide] = useState(false);
  const beside = acts && wide;
  // The close button is written before the actions and stays on the first row; narrow, the actions take a row of their own below it.
  const closes = parts.filter((child) => isValidElement(child) && child.type === AlertClose);
  const actions = parts.filter(isActions);
  const main = parts.filter((child) => !closes.includes(child) && !actions.includes(child));
  const ordered = [...main, ...(beside ? [...actions, ...closes] : [...closes, ...actions])];
  const indent = has(AlertIcon) ? metrics.icon + theme.space[metrics.gap] : 0;
  const scope = useMemo(() => ({ variant, size, paint, severity, beside, indent }), [variant, size, paint, severity, beside, indent]);
  const content = useMemo(() => ({ color: paint.ink, ownsIcons: true, iconSize: metrics.icon, text: theme.type(metrics.description === "1" ? "xs" : "sm") }), [paint, metrics, theme]);

  const corner = useCorner(theme.radius.alert);

  // iOS has no live regions, so the words are sent to VoiceOver.
  const words = readableText(children);
  const announce = useEvent(() => {
    if (Platform.OS !== "ios" || live === "off" || !words) return;
    AccessibilityInfo.announceForAccessibilityWithOptions(`${severity}: ${words}`, { queue: live === "polite" });
  });
  useEffect(() => { announce(); }, [announce, words]);

  return (
    <View
      role={live === "assertive" ? "alert" : live === "polite" ? "status" : undefined}
      accessibilityLiveRegion={live === "off" ? "none" : live}
      {...props}
      ref={ref}
      onLayout={acts ? composeHandlers(onLayout, (event) => setWide(event.nativeEvent.layout.width >= ALERT_ACTIONS_BESIDE)) : onLayout}
      style={[
        styles.root,
        acts ? styles.wrap : null,
        {
          gap: theme.space[metrics.gap],
          paddingHorizontal: theme.space[metrics.inline],
          paddingVertical: theme.space[metrics.block],
          borderRadius: corner,
          backgroundColor: paint.background,
          borderColor: paint.border,
        },
        style,
      ]}
    >
      <AlertContext.Provider value={scope}>
        <ContentStyleContext.Provider value={content}>
          {/* One keyed list in either order, so a button keeps its state when the actions move. */}
          {acts ? controlText(ordered, { style: styles.grow }) : controlText(children, { style: styles.grow })}
        </ContentStyleContext.Provider>
      </AlertContext.Provider>
    </View>
  );
}

export interface AlertIconProps extends Omit<ViewProps, "ref"> {
  /** Replaces the icon of the severity. */
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Shows the severity without color. A reader hears `severityLabel` here. */
export function AlertIcon({ children, style, ref, ...props }: AlertIconProps) {
  const { variant, size, paint, severity } = useAlert("AlertIcon");
  const { icon, titleLine } = ALERT_SIZES[size];
  const content = useMemo(() => ({ color: paint.icon, ownsIcons: true, iconSize: icon }), [paint.icon, icon]);
  return (
    <View accessible accessibilityRole="image" accessibilityLabel={severity} {...props} ref={ref} style={[{ width: icon, height: icon, marginTop: (titleLine - icon) / 2 }, styles.part, style]}>
      <ContentStyleContext.Provider value={content}>{children ?? <Icon icon={GLYPHS[variant]} />}</ContentStyleContext.Provider>
    </View>
  );
}

export interface AlertContentProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
export function AlertContent({ style, children, ref, ...props }: AlertContentProps) {
  const theme = useTheme();
  const { size } = useAlert("AlertContent");
  return <View {...props} ref={ref} style={[styles.grow, { gap: theme.space[ALERT_SIZES[size].words] }, style]}>{controlText(children)}</View>;
}

export interface AlertTitleProps extends TextProps {
  /** Makes it a heading of this level. Most alerts are not part of the outline. */
  level?: 1 | 2 | 3 | 4 | 5 | 6;
}
export function AlertTitle({ level, ...props }: AlertTitleProps) {
  const { size } = useAlert("AlertTitle");
  const heading = level ? { accessibilityRole: "header" as const, ...(Platform.OS === "web" ? { "aria-level": level } : null) } : null;
  return <Text size={ALERT_SIZES[size].title} weight="semibold" leading="snug" tone="inherit" {...heading} {...props} />;
}

export type AlertDescriptionProps = TextProps;
export function AlertDescription(props: AlertDescriptionProps) {
  const { size } = useAlert("AlertDescription");
  return <Text size={ALERT_SIZES[size].description} tone="inherit" {...props} />;
}

export interface AlertActionsProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}

/**
 * Buttons that answer the alert. They sit under the words while the alert is
 * narrow and beside them once it is wide enough, by the alert's own width.
 */
export function AlertActions({ style, children, ref, ...props }: AlertActionsProps) {
  const theme = useTheme();
  const { size, beside, indent } = useAlert("AlertActions");
  const { titleLine } = ALERT_SIZES[size];
  return (
    <View
      {...props}
      ref={ref}
      style={[
        styles.actions,
        { gap: theme.spacing.clusterGap },
        beside ? { flexShrink: 0, alignSelf: "center", minHeight: titleLine } : { width: "100%", paddingStart: indent },
        style,
      ]}
    >
      {children}
    </View>
  );
}

export interface AlertCloseProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "asChild"> {
  style?: StyleProp<ViewStyle>;
  /** Replaces the cross. */
  children?: ReactNode;
}

/** Only a button: set `open` to false, or stop rendering the alert, in `onPress`. */
export function AlertClose({ accessibilityLabel = "Dismiss", style, children, ...props }: AlertCloseProps) {
  const theme = useTheme();
  const { size, paint } = useAlert("AlertClose");
  const { close, cross, titleLine } = ALERT_SIZES[size];
  const lift = (titleLine - close) / 2;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel}
      {...props}
      scale="icon"
      ring={paint.ink}
      radius={theme.radius.action}
      style={({ pressed, hovered }) => [
        styles.part,
        { width: close, height: close, marginTop: lift, marginBottom: lift, marginEnd: lift, backgroundColor: pressed || hovered ? withAlpha(paint.ink, 0.14) : "transparent" },
        style,
      ]}
    >
      {children ?? <Icon icon={IconX} size={cross} stroke={2} />}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignItems: "flex-start", borderWidth: 1 },
  wrap: { flexWrap: "wrap" },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  part: { alignItems: "center", justifyContent: "center", flexShrink: 0 },
  grow: { flexGrow: 1, flexShrink: 1, flexBasis: 0, minWidth: 0 },
});
