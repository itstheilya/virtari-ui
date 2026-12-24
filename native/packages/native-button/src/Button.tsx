import { Children, useContext, useMemo, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import { ContentStyleContext, controlText, readableText, useTheme } from "@virtari-packages/native-core";
import { Pressable, SpinnerRing, type PressableProps } from "@virtari-packages/native-primitives";
import { BUTTON_SIZES, buttonPaint, type ButtonColor, type ButtonSize, type ButtonVariant } from "./Button.tokens";
import { ButtonGroupContext } from "./context";

export interface ButtonProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring"> {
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
  children?: ReactNode;
}

export function Button({
  color: ownColor, variant: ownVariant, size: ownSize, loading = false, loadingText = "Loading", leftSection, rightSection,
  iconOnly, fullWidth = false, disabled: ownDisabled, style, children, accessibilityLabel, accessibilityState, ...props
}: ButtonProps) {
  const theme = useTheme();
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
      light={link ? false : buttonPaint(theme, color, variant, false).ink}
      radius={link ? theme.radius.xs : theme.radius.button}
      style={(state) => {
        const paint = buttonPaint(theme, color, variant, state.pressed || state.hovered);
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
        <Content color={buttonPaint(theme, color, variant, state.pressed || state.hovered).ink} size={size} link={link}>
          <View style={[styles.row, { gap: metrics.gap }, loading ? styles.hidden : null]}>
            {leftSection}
            {controlText(children, { style: styles.label })}
            {rightSection}
          </View>
          {loading ? (
            <View style={styles.spinner}>
              <SpinnerRing size={metrics.icon} color={buttonPaint(theme, color, variant, false).ink} />
            </View>
          ) : null}
        </Content>
      )}
    </Pressable>
  );
}

function Content({ color, size, link, children }: { color: string; size: ButtonSize; link: boolean; children: ReactNode }) {
  const theme = useTheme();
  const metrics = BUTTON_SIZES[size];
  const value = useMemo(() => ({
    color,
    iconSize: metrics.icon,
    text: [theme.type(metrics.text, "medium"), link ? styles.link : null],
  }), [color, metrics, theme, link]);
  return <ContentStyleContext.Provider value={value}>{children}</ContentStyleContext.Provider>;
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexShrink: 1 },
  label: { flexShrink: 1, textAlign: "center" },
  link: { textDecorationLine: "underline" },
  hidden: { opacity: 0 },
  spinner: { position: "absolute", top: 0, bottom: 0, start: 0, end: 0, alignItems: "center", justifyContent: "center" },
});
