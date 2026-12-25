import { useEffect, useMemo, useRef, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconMinus from "@tabler/icons-react-native/IconMinus";
import { BaseText, ContentStyleContext, Surface, controlText, readableText, useControlGlass, useDirection, useGlassMode, useReducedMotion, useTheme, useCorner, type FontWeight, type TextSize } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Collapse, Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { fadeTo, springTo, withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { CARD_BORDER, CARD_DYE, CARD_ICON, CHIP_SIZES, MARK_SIZES, choicePaint, type ChoiceSize } from "./Checkbox.tokens";

/*
 * What a checkbox and a radio have in common: the row, the card, the chip and the
 * group around them. native-radio-group draws the same parts, so the two always match.
 */

/** Colors and sizes loose strings and icons inside it. */
export function Tinted({ color, size, weight, icon, children }: { color: string; size: TextSize; weight?: FontWeight; icon?: number; children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo(() => ({ color, iconSize: icon, text: theme.type(size, weight) }), [color, icon, theme, size, weight]);
  return <ContentStyleContext.Provider value={value}>{controlText(children, { style: styles.shrink })}</ContentStyleContext.Provider>;
}

export type ChoicePressableProps = Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild" | "style"> & { style?: StyleProp<ViewStyle> };

export interface ChoiceRowProps extends ChoicePressableProps {
  label: ReactNode;
  description?: ReactNode;
  size: ChoiceSize;
  error: boolean;
  mark: (pressed: boolean) => ReactNode;
}

/** A mark with its label. The whole row takes the press. */
export function ChoiceRow({ label, description, size, error, mark, disabled, style, ...props }: ChoiceRowProps) {
  const theme = useTheme();
  const { box, text } = MARK_SIZES[size];
  const line = theme.type(text).lineHeight;
  // Together with the gap of a group this puts rows one finger apart.
  const padding = Math.max(0, (theme.targetMin - theme.spacing.clusterGap - line) / 2);
  return (
    <Pressable
      {...props}
      disabled={disabled}
      radius={theme.radius.xs}
      style={[styles.row, { gap: theme.spacing.gapIcon, paddingVertical: padding }, disabled ? { opacity: theme.opacity.disabled } : null, style]}
    >
      {({ pressed }) => (
        <>
          <View style={{ marginTop: (line - box) / 2 }}>{mark(pressed)}</View>
          <View style={[styles.shrink, { gap: theme.space[0.5] }]}>
            <Tinted color={error ? theme.color.dangerText : theme.color.text} size={text} weight="medium">{label}</Tinted>
            {description ? <Tinted color={theme.color.textMuted} size="xs">{description}</Tinted> : null}
          </View>
        </>
      )}
    </Pressable>
  );
}

export type ChoiceCardLayout = "row" | "icon-grid";
export interface ChoiceCardContent {
  label?: ReactNode;
  description?: ReactNode;
  /** Beside the label, for a price or other detail. Row layout only. */
  trailing?: ReactNode;
  /** Short note under the text, such as "Recommended". */
  badge?: ReactNode;
  /** Shown in a tile above the text. Switches the layout to `icon-grid`. */
  icon?: ReactNode;
  layout?: ChoiceCardLayout;
}
export interface ChoiceCardProps extends ChoicePressableProps, ChoiceCardContent {
  selected: boolean;
  error: boolean;
  size: ChoiceSize;
  mark: (pressed: boolean) => ReactNode;
  children?: ReactNode;
}

/** A selectable panel. It follows the surface style, with a wash and a solid edge while selected. */
export function ChoiceCard({ label, description, trailing, badge, icon, layout, selected, error, size, mark, children, disabled, style, ...props }: ChoiceCardProps) {
  const theme = useTheme();
  const paint = choicePaint(theme, error);
  const radius = useCorner(theme.radius.checkboxCard);
  // On glass a wash would hide what the card bends, so being chosen is a color laid into it.
  const glass = useControlGlass();
  const wash = glass ? withAlpha(paint.solid, CARD_DYE) : paint.wash;
  const grid = (layout ?? (icon ? "icon-grid" : "row")) === "icon-grid";
  const chosen = useSelected(selected);
  const line = theme.type("sm").lineHeight;
  const align: ViewStyle | null = grid ? { alignItems: "center" } : null;
  const center = grid ? "center" as const : undefined;

  const text = (
    <View style={[styles.fill, { gap: theme.space[1] }, align]}>
      <View style={[styles.labelRow, { columnGap: theme.spacing.stackGap }, grid ? { justifyContent: "center" } : null]}>
        {label ? <View style={styles.shrink}><Tinted color={theme.color.text} size="sm" weight="semibold">{grid ? centered(label) : label}</Tinted></View> : null}
        {trailing && !grid ? <View style={styles.trailing}><Tinted color={theme.color.text} size="sm" weight="semibold">{trailing}</Tinted></View> : null}
      </View>
      {description ? <Tinted color={glass ? theme.color.text : theme.color.textMuted} size="xs">{grid ? centered(description) : description}</Tinted> : null}
      {badge ? <Tinted color={glass ? theme.color.text : theme.color.primaryText} size="xs" weight="medium">{badge}</Tinted> : null}
    </View>
  );

  return (
    <Pressable
      {...props}
      disabled={disabled}
      scale="card"
      radius={radius}
      style={[
        grid ? styles.cardGrid : styles.cardRow,
        { gap: grid ? theme.space[2] : theme.space[3], paddingHorizontal: theme.space[3.5], paddingVertical: grid ? theme.space[4] : theme.space[3] },
        disabled ? { opacity: theme.opacity.disabled } : null,
        style,
      ]}
    >
      {({ pressed, hovered }) => (
        <>
          <Surface radius={radius} style={StyleSheet.absoluteFill} pointerEvents="none" />
          {error || pressed || hovered ? <View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, borderWidth: CARD_BORDER, borderColor: error ? paint.solid : theme.color.borderInteractive }]} /> : null}
          <Animated.View pointerEvents="none" style={[StyleSheet.absoluteFill, { borderRadius: radius, borderWidth: CARD_BORDER, borderColor: paint.solid, backgroundColor: wash }, chosen]} />
          <View style={grid ? { position: "absolute", top: theme.space[2.5], end: theme.space[2.5] } : { marginTop: Math.max(0, (line - MARK_SIZES[size].box) / 2) }}>{mark(pressed)}</View>
          {children ? <View style={styles.fill}>{children}</View> : (
            <>
              {icon && grid ? (
                <View aria-hidden style={{ width: CARD_ICON.tile, height: CARD_ICON.tile, borderRadius: theme.radius.controlAction, alignItems: "center", justifyContent: "center", backgroundColor: error ? theme.color.dangerBg : theme.color.primaryBg }}>
                  <Tinted color={paint.text} size="sm" icon={CARD_ICON.glyph}>{icon}</Tinted>
                </View>
              ) : null}
              {text}
            </>
          )}
        </>
      )}
    </Pressable>
  );

  function centered(node: ReactNode) {
    return controlText(node, { style: { textAlign: center, flexShrink: 1 } });
  }
}

function useSelected(selected: boolean) {
  const reduced = useReducedMotion();
  const shown = useSharedValue(selected ? 1 : 0);
  useEffect(() => { shown.value = fadeTo(selected ? 1 : 0, "fast", "out", reduced); }, [selected, reduced, shown]);
  return useAnimatedStyle(() => ({ opacity: shown.value }));
}

export interface ChoiceChipProps extends ChoicePressableProps {
  state: boolean | "indeterminate";
  size: ChoiceSize;
  error: boolean;
  children?: ReactNode;
}

/** A pill whose label moves aside for the mark, so its width never changes and neighbours stay put. */
export function ChoiceChip({ state, size, error, disabled, style, children, ...props }: ChoiceChipProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const paint = choicePaint(theme, error);
  // In a glass mode a chosen pill is filled, because a faint wash would not tell it from its neighbours.
  const filled = useGlassMode();
  const chosenInk = filled ? paint.ink : paint.text;
  const metrics = CHIP_SIZES[size];
  const gap = theme.space[1.5];
  const on = state !== false;
  const chosen = useSelected(on);
  const mark = useSharedValue(on ? 1 : 0);
  const show = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    mark.value = springTo(on ? 1 : 0, on ? "press" : "quick", reduced);
    show.value = fadeTo(on ? 1 : 0, "fast", "out", reduced);
  }, [on, reduced, mark, show]);
  const aside = ((metrics.icon + gap) / 2) * (useDirection() === "rtl" ? 1 : -1);
  const marking = useAnimatedStyle(() => ({ opacity: show.value, transform: [{ scale: 0.4 + mark.value * 0.6 }] }));
  const moving = useAnimatedStyle(() => ({ transform: [{ translateX: (1 - mark.value) * aside }] }));
  const radius = theme.radius.pillCheckbox;
  return (
    <Pressable
      {...props}
      disabled={disabled}
      scale="control"
      radius={radius}
      style={({ pressed, hovered }) => [
        styles.chip,
        {
          gap,
          minHeight: theme.size[metrics.height],
          paddingHorizontal: theme.space[metrics.padding],
          paddingVertical: theme.space[1],
          borderWidth: CARD_BORDER,
          borderColor: paint.edge,
          backgroundColor: (pressed || hovered) && !on ? theme.color.bgMuted : paint.rest,
        },
        disabled ? { opacity: theme.opacity.disabled } : null,
        style,
      ]}
    >
      <Animated.View pointerEvents="none" style={[styles.over, { borderRadius: radius, borderWidth: CARD_BORDER, borderColor: paint.solid, backgroundColor: filled ? paint.solid : paint.wash }, chosen]} />
      <Animated.View style={marking}><Glyph mixed={state === "indeterminate"} size={metrics.icon} color={chosenInk} /></Animated.View>
      <Animated.View style={[styles.chipLabel, moving]}>
        <Tinted color={on ? chosenInk : theme.color.text} size={metrics.text} weight="medium" icon={metrics.icon + 2}>{children}</Tinted>
      </Animated.View>
    </Pressable>
  );
}

export function Glyph({ mixed, size, color }: { mixed: boolean; size: number; color: string }) {
  const value = useMemo(() => ({ color }), [color]);
  return <ContentStyleContext.Provider value={value}><Icon icon={mixed ? IconMinus : IconCheck} size={size} stroke={3} color="current" /></ContentStyleContext.Provider>;
}

export interface ChoiceGroupFrameProps extends Omit<ViewProps, "role" | "ref"> {
  label?: ReactNode;
  description?: ReactNode;
  /** Shown with an icon under the choices, announced, and marks every choice as invalid. */
  error?: ReactNode;
  required?: boolean;
  /** Spoken after the label in place of the asterisk. */
  requiredLabel?: string;
  disabled?: boolean;
  orientation?: "vertical" | "horizontal";
  role?: "group" | "radiogroup";
  ref?: Ref<ViewRef>;
}

/** Label, help, choices and error. Children dim themselves, so a disabled group is never dimmed twice. */
export function ChoiceGroupFrame({ label, description, error, required = false, requiredLabel = "required", disabled = false, orientation = "vertical", role = "group", accessibilityLabel, style, children, ref, ...props }: ChoiceGroupFrameProps) {
  const theme = useTheme();
  const words = readableText(label);
  const dim = disabled ? { opacity: theme.opacity.disabled } : null;
  // Android and the web speak the live region. iOS has none, so a new error is told, once.
  const failure = error ? readableText(error) : "";
  const spoken = useRef(failure);
  useEffect(() => {
    if (failure === spoken.current) return;
    spoken.current = failure;
    if (failure && Platform.OS === "ios") AccessibilityInfo.announceForAccessibilityWithOptions(failure, { queue: true });
  }, [failure]);
  return (
    <View {...props} ref={ref} role={role} accessibilityLabel={accessibilityLabel ?? (words || undefined)} style={[{ gap: theme.spacing.labelGap }, style]}>
      {label || description ? (
        <View style={[{ gap: theme.space[0.5] }, dim]}>
          {label ? (
            <Tinted color={theme.color.text} size="sm" weight="semibold">
              {typeof label === "string" || typeof label === "number" ? (
                <BaseText accessibilityLabel={required ? `${label}, ${requiredLabel}` : undefined}>
                  {label}
                  {required ? <BaseText style={{ color: theme.color.dangerText }}> *</BaseText> : null}
                </BaseText>
              ) : label}
            </Tinted>
          ) : null}
          {description ? <Tinted color={theme.color.textMuted} size="xs">{description}</Tinted> : null}
        </View>
      ) : null}
      <View style={[{ gap: theme.spacing.clusterGap }, orientation === "horizontal" ? [styles.wrap, { columnGap: theme.spacing.slotGap }] : null]}>{children}</View>
      {/* The region is there before its words: one that arrives together with them is not always spoken. */}
      <View accessibilityLiveRegion="polite" aria-live="polite">
        <Collapse open={Boolean(error)}>
          <View style={[styles.error, { gap: theme.space[1] }]}>
            <Tinted color={theme.color.dangerText} size="xs" icon={14}>
              <Icon icon={IconAlertCircle} />
              {error}
            </Tinted>
          </View>
        </Collapse>
      </View>
    </View>
  );
}

/** Name and hint of a labeled choice, from the words it shows. */
export function choiceWords(content: Pick<ChoiceCardContent, "label" | "description" | "trailing" | "badge">) {
  return {
    name: readableText(content.label) || undefined,
    hint: [content.trailing, content.description, content.badge].map(readableText).filter(Boolean).join(", ") || undefined,
  };
}

const styles = StyleSheet.create({
  shrink: { flexShrink: 1 },
  fill: { flexGrow: 1, flexShrink: 1 },
  row: { flexDirection: "row", alignItems: "flex-start", alignSelf: "flex-start", maxWidth: "100%" },
  wrap: { flexDirection: "row", flexWrap: "wrap" },
  cardRow: { flexDirection: "row", alignItems: "flex-start" },
  cardGrid: { flexDirection: "column", alignItems: "center" },
  labelRow: { flexDirection: "row", flexWrap: "wrap", justifyContent: "space-between" },
  trailing: { marginStart: "auto", flexShrink: 1 },
  chip: { flexDirection: "row", alignItems: "center", justifyContent: "center", maxWidth: "100%" },
  chipLabel: { flexDirection: "row", alignItems: "center", flexShrink: 1 },
  // Covers the chip's own border.
  over: { position: "absolute", top: -CARD_BORDER, bottom: -CARD_BORDER, start: -CARD_BORDER, end: -CARD_BORDER },
  error: { flexDirection: "row", alignItems: "center" },
});
