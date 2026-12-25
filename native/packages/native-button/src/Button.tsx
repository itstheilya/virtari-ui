import { Children, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { AccessibilityInfo, StyleSheet, View } from "react-native";
import { ContentStyleContext, ControlGlass, controlText, readableText, useControlGlass, useTheme } from "@virtari-packages/native-core";
import { PressContent, Pressable, SpinnerRing, type PressableProps } from "@virtari-packages/native-primitives";
import { BUTTON_SIZES, buttonGlass, buttonPaint, type ButtonColor, type ButtonSize, type ButtonVariant } from "./Button.tokens";
import { ButtonGroupContext } from "./context";

export interface ButtonProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "swell" | "pull" | "pulse" | "body" | "under"> {
  /** What the action means. */
  color?: ButtonColor;
  /** How loud it is. One solid button per view. */
  variant?: ButtonVariant;
  /** `md` is 44 points on touch. */
  size?: ButtonSize;
  /** Shows a spinner in place of the label, keeps the width, and blocks presses. */
  loading?: boolean;
  /** Spoken while loading, in the app's language. */
  loadingText?: string;
  leftSection?: ReactNode;
  rightSection?: ReactNode;
  /** Square, for a lone icon. Needs `accessibilityLabel`. */
  iconOnly?: boolean;
  fullWidth?: boolean;
  /**
   * `"success"` swells the button once and draws a check in its leading icon slot, or in place of the
   * icon of an icon-only button. The button's name is spoken when it turns on, so say what succeeded
   * in the label or `accessibilityLabel`. Clear it yourself when the moment has passed.
   */
  status?: "success";
  children?: ReactNode;
}

export function Button({
  color: ownColor, variant: ownVariant, size: ownSize, loading = false, loadingText = "Loading", leftSection, rightSection,
  iconOnly, fullWidth = false, status, disabled: ownDisabled, style, children, accessibilityLabel, accessibilityState, ...props
}: ButtonProps) {
  const theme = useTheme();
  const glassy = useControlGlass();
  const group = useContext(ButtonGroupContext);
  const color = ownColor ?? group?.color ?? "primary";
  const variant = ownVariant ?? group?.variant ?? "solid";
  const size = ownSize ?? group?.size ?? "md";
  const disabled = ownDisabled ?? group?.disabled ?? false;

  const words = readableText(children);
  const icon = iconOnly ?? (!words && [leftSection, rightSection, ...Children.toArray(children)].filter(Boolean).length === 1);
  const link = variant === "link";
  const metrics = BUTTON_SIZES[size];
  const height = theme.size[size];
  // In liquid glass every button but a solid, ghost or link one is clear glass, and all but ghost and link swell.
  const glass = glassy ? buttonGlass(theme, color, variant) : null;
  // A capsule up to the tallest size. A label that wraps keeps that corner.
  const radius = link ? theme.radius.xs : Math.min(theme.radius.button, theme.size["3xl"] / 2);
  const paintFor = (active: boolean) => {
    const paint = buttonPaint(theme, color, variant, active);
    // In an attached group the bar is the glass, and a soft button lays its color on it.
    return glass ? { ...paint, background: (group?.attached && glass.dye) || "transparent", border: "transparent", ink: glass.ink } : paint;
  };

  const success = status === "success";
  const name = accessibilityLabel ?? props["aria-label"] ?? words.trim();
  const wins = useRef({ count: 0, was: success });
  if (wins.current.was !== success) wins.current = { count: wins.current.count + Number(success), was: success };
  const won = wins.current.count;
  const spoken = useRef(won);
  useEffect(() => {
    if (spoken.current === won) return;
    spoken.current = won;
    // A name that stays the same is not read again by itself, so the success is spoken once.
    if (name) AccessibilityInfo.announceForAccessibility(name);
  }, [won, name]);
  // The check takes the leading icon's place; alone in an icon-only button it takes the icon's.
  const checkAsLabel = success && icon && !leftSection && !rightSection;
  const check = success ? <Check size={metrics.icon} color={paintFor(false).ink} /> : null;

  if (process.env.NODE_ENV !== "production" && icon && !accessibilityLabel && !props["aria-label"]) {
    console.warn("Virtari Button: an icon-only button needs accessibilityLabel.");
  }

  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      accessibilityLabel={loading ? loadingText : accessibilityLabel}
      accessibilityState={{ ...accessibilityState, busy: loading }}
      disabled={disabled || loading}
      scale={link || group?.attached ? "none" : icon ? "icon" : fullWidth ? "wide" : "control"}
      light={link ? false : paintFor(false).ink}
      swell={glassy && !link && variant !== "ghost" && !group?.attached}
      pull={!link && !group?.attached}
      pulse={won}
      body={group?.attached ? group.motion : undefined}
      under={glass && !group?.attached ? <ControlGlass radius={Math.min(radius, height / 2)} dye={glass.dye} /> : null}
      radius={radius}
      style={(state) => {
        const paint = paintFor(state.pressed || state.hovered);
        return [
          {
            alignItems: "center",
            justifyContent: "center",
            alignSelf: fullWidth ? "stretch" : undefined,
            maxWidth: "100%",
            backgroundColor: paint.background,
          },
          link ? null : {
            minHeight: height,
            minWidth: height,
            paddingHorizontal: icon ? 0 : theme.space[metrics.padding],
            paddingVertical: theme.space[0.5],
            borderWidth: 1,
            borderColor: paint.border,
          },
          disabled ? { opacity: theme.opacity.disabled } : null,
          typeof style === "function" ? style(state) : style,
        ];
      }}
    >
      {(state) => (
        <Content color={paintFor(state.pressed || state.hovered).ink} size={size} link={link}>
          <PressContent swap={`${won}|${words}`} hidden={loading} style={[styles.row, { gap: metrics.gap }]}>
            {check && !checkAsLabel ? check : leftSection}
            {checkAsLabel ? check : controlText(children, { style: styles.label })}
            {rightSection}
          </PressContent>
          {loading ? (
            <View style={styles.spinner}>
              <SpinnerRing size={metrics.icon} color={paintFor(false).ink} />
            </View>
          ) : null}
        </Content>
      )}
    </Pressable>
  );
}

/** A check made of two edges of a turned box, so the button needs no drawing library. Decoration: the label says what succeeded. */
function Check({ size, color }: { size: number; color: string }) {
  const stroke = Math.max(2, Math.round(size / 9));
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
      <View style={{ width: size * 0.34, height: size * 0.62, marginTop: -size * 0.12, borderColor: color, borderBottomWidth: stroke, borderEndWidth: stroke, direction: "ltr", transform: [{ rotate: "45deg" }] }} />
    </View>
  );
}

function Content({ color, size, link, children }: { color: string; size: ButtonSize; link: boolean; children: ReactNode }) {
  const theme = useTheme();
  const metrics = BUTTON_SIZES[size];
  const value = useMemo(() => ({
    color,
    iconSize: metrics.icon,
    ownsIcons: true,
    text: [theme.type(metrics.text, "medium"), link ? styles.link : null],
  }), [color, metrics, theme, link]);
  return <ContentStyleContext.Provider value={value}>{children}</ContentStyleContext.Provider>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexShrink: 1 },
  label: { flexShrink: 1, textAlign: "center" },
  link: { textDecorationLine: "underline" },
  spinner: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, alignItems: "center", justifyContent: "center" },
});
