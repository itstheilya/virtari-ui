import { useMemo, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, controlText, readableText, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, type PressState, type PressableProps } from "@virtari-packages/native-primitives";
import { withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { BADGE_SIZES, REMOVE_PADDING, badgePaint, type BadgeColor, type BadgeShape, type BadgeSize, type BadgeVariant } from "./Badge.tokens";
import { BadgeCount, COUNT } from "./BadgeCount";

export interface BadgeProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  /** What it means. */
  color?: BadgeColor;
  /** How loud it is. */
  variant?: BadgeVariant;
  size?: BadgeSize;
  /** `square` takes the theme's small item radius. */
  shape?: BadgeShape;
  /** A colored dot before the label, in place of `leftSection`. */
  dot?: boolean;
  /** The dot alone. Give it `accessibilityLabel`, or it is hidden as decoration. */
  dotOnly?: boolean;
  leftSection?: ReactNode;
  /** Not shown while `onRemove` is set. */
  rightSection?: ReactNode;
  /** Adds a remove button. */
  onRemove?: () => void;
  /** Name of the remove button, in the app's language. Default "Remove" and the label. */
  removeLabel?: string;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

const REST: PressState = { pressed: false, hovered: false, focusVisible: false };

/** A short status, count or tag. It becomes a button when it has `onPress`. */
export function Badge({
  color = "primary", variant = "soft", size = "md", shape = "pill", dot = false, dotOnly = false,
  leftSection, rightSection, onRemove, removeLabel, onPress, onLongPress, disabled, style, children, ref, ...props
}: BadgeProps) {
  const theme = useTheme();
  const metrics = BADGE_SIZES[size];
  const radius = shape === "square" ? Math.min(theme.radius.navItem, theme.radius[4]) : theme.radius.badge;
  const words = readableText(children);

  if (dotOnly) {
    const named = !!(props.accessibilityLabel ?? props["aria-label"]);
    return (
      <View
        accessible={named}
        accessibilityRole={named ? "image" : undefined}
        aria-hidden={named ? undefined : true}
        {...props as object}
        ref={ref}
        style={[{ width: metrics.dot, height: metrics.dot, borderRadius: theme.radius.full, flexShrink: 0, backgroundColor: badgePaint(theme, color, "soft", false).dot }, style]}
      />
    );
  }

  const pressable = !!(onPress || onLongPress);
  const remove = removeLabel ?? `Remove ${words}`.trim();
  const box = ({ pressed, hovered }: PressState): StyleProp<ViewStyle> => {
    const paint = badgePaint(theme, color, variant, pressed || hovered);
    return [
      styles.root,
      {
        minHeight: metrics.height,
        paddingHorizontal: theme.space[metrics.padding],
        gap: theme.space[metrics.gap],
        borderRadius: radius,
        backgroundColor: paint.background,
        borderColor: paint.border,
        opacity: disabled ? theme.opacity.disabled : 1,
      },
      style,
    ];
  };
  const body = (
    <Label color={badgePaint(theme, color, variant, false).ink} size={size}>
      {dot ? <View style={{ width: metrics.dot, height: metrics.dot, borderRadius: theme.radius.full, backgroundColor: badgePaint(theme, color, variant, false).dot }} /> : leftSection}
      {(typeof children === "number" || typeof children === "string") && COUNT.test(String(children))
        ? <BadgeCount text={String(children)} />
        : controlText(children, { style: styles.label })}
      {onRemove ? (
        <Pressable
          // Inside a pressable badge a reader cannot reach it, so the badge offers the same action.
          {...(pressable ? { "aria-hidden": true, tabIndex: -1 as const } : { accessibilityRole: "button" as const, accessibilityLabel: remove })}
          disabled={disabled}
          scale="icon"
          radius={theme.radius.full}
          ringInset
          onPress={onRemove}
          style={({ pressed, hovered }) => ({
            padding: REMOVE_PADDING,
            marginEnd: -theme.space[1],
            backgroundColor: pressed || hovered ? withAlpha(badgePaint(theme, color, variant, false).ink, 0.16) : "transparent",
          })}
        >
          <ContentStyleContext.Provider value={{ color: badgePaint(theme, color, variant, false).ink }}><Icon icon={IconX} size={metrics.icon - 2} stroke={2.5} /></ContentStyleContext.Provider>
        </Pressable>
      ) : rightSection}
    </Label>
  );

  if (!pressable) return <View {...props as object} ref={ref} style={box(REST)}>{body}</View>;
  return (
    <Pressable
      accessibilityRole="button"
      {...(onRemove ? { accessibilityActions: [{ name: "delete", label: remove }], onAccessibilityAction: onRemove, ...removeKeys(onRemove) } : null)}
      {...props}
      ref={ref}
      disabled={disabled}
      onPress={onPress}
      onLongPress={onLongPress}
      scale="chip"
      light
      radius={radius}
      style={box}
    >
      {body}
    </Pressable>
  );
}

const removeKeys = (remove: () => void): object | null => (Platform.OS !== "web" ? null : {
  onKeyDown: (event: { key: string; preventDefault(): void }) => {
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    event.preventDefault();
    remove();
  },
});

function Label({ color, size, children }: { color: string; size: BadgeSize; children: ReactNode }) {
  const theme = useTheme();
  const { text, icon } = BADGE_SIZES[size];
  const value = useMemo(() => ({ color, iconSize: icon, ownsIcons: true, text: theme.type(text, "medium") }), [color, icon, text, theme]);
  return <ContentStyleContext.Provider value={value}>{children}</ContentStyleContext.Provider>;
}

const styles = StyleSheet.create({
  root: { flexDirection: "row", alignItems: "center", justifyContent: "center", flexShrink: 1, maxWidth: "100%", borderWidth: 1 },
  label: { flexShrink: 1 },
});
