import { Children, createContext, useContext, useEffect, useId, useMemo, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { interpolate, useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconArrowDown from "@tabler/icons-react-native/IconArrowDown";
import IconCaretDownFilled from "@tabler/icons-react-native/IconCaretDownFilled";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconMinus from "@tabler/icons-react-native/IconMinus";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { ContentStyleContext, Surface, controlText, useControlGlass, useReducedMotion, useTheme, useCorner, CornerInside } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Collapse, Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { Text, type TextStep } from "@virtari-packages/native-text";
import { composeHandlers, fadeTo, springTo, useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { ACCORDION_SIZES, ACCORDION_VARIANTS, accordionPaint, type AccordionColor, type AccordionSize, type AccordionVariant } from "./Accordion.tokens";

export type AccordionIconType = "chevron" | "plus-minus" | "arrow" | "caret" | "none";
export type AccordionIconPosition = "start" | "end";

interface RootValue {
  variant: AccordionVariant; size: AccordionSize; color: AccordionColor; iconType: AccordionIconType; iconPosition: AccordionIconPosition;
  disabled: boolean; open: readonly string[]; toggle: (value: string) => void;
}
const RootContext = createContext<RootValue | null>(null);
const LastContext = createContext(false);
const ItemContext = createContext<{ value: string; open: boolean; disabled: boolean; color: AccordionColor; id: string } | null>(null);

function useRequired<T>(context: React.Context<T | null>, part: string, parent: string): T {
  const value = useContext(context);
  if (!value) throw new Error(`Virtari ${part} must be inside <${parent}>.`);
  return value;
}

interface AccordionBaseProps extends Omit<ViewProps, "ref" | "role"> {
  variant?: AccordionVariant;
  size?: AccordionSize;
  /** Ink under the finger and of the open indicator, and the border of an open `separated` item. */
  color?: AccordionColor;
  iconType?: AccordionIconType;
  iconPosition?: AccordionIconPosition;
  disabled?: boolean;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
export interface AccordionSingleProps extends AccordionBaseProps {
  type: "single";
  /** The open item, or an empty string for none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Lets the open item close again. */
  collapsible?: boolean;
}
export interface AccordionMultipleProps extends AccordionBaseProps {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;

export function Accordion(all: AccordionProps) {
  const {
    type, value, defaultValue, onValueChange, collapsible = false, variant = "plain", size = "md", color = "neutral", iconType = "chevron",
    iconPosition = "end", disabled = false, style, children, ...props
  } = all as AccordionBaseProps & { type: "single" | "multiple"; value?: string | string[]; defaultValue?: string | string[]; onValueChange?: (value: never) => void; collapsible?: boolean };
  const theme = useTheme();
  const single = type === "single";
  const [current, setCurrent] = useControllableState<string | string[]>({ value, defaultValue: defaultValue ?? (single ? "" : []), onChange: onValueChange as (value: string | string[]) => void });

  const root = useMemo<RootValue>(() => {
    const open = Array.isArray(current) ? current : current ? [current] : [];
    return {
      variant, size, color, iconType, iconPosition, disabled, open,
      toggle: (item) => {
        if (!single) setCurrent(open.includes(item) ? open.filter((entry) => entry !== item) : [...open, item]);
        else if (!open.includes(item)) setCurrent(item);
        else if (collapsible) setCurrent("");
      },
    };
  }, [current, setCurrent, single, collapsible, variant, size, color, iconType, iconPosition, disabled]);

  const list = Children.toArray(children);
  const items = (
    <RootContext.Provider value={root}>
      {list.map((child, index) => <LastContext.Provider key={(child as { key?: string }).key ?? index} value={index === list.length - 1}>{child}</LastContext.Provider>)}
    </RootContext.Provider>
  );
  const radius = useCorner(theme.radius.card);
  // In liquid glass a bordered group is one sheet of glass too, as on the web.
  const glass = useControlGlass();
  if (variant === "contained" || (variant === "bordered" && glass)) {
    return (
      <Surface {...props} radius={radius} style={[{ borderWidth: 1, borderColor: theme.color.borderMuted }, style]}>
        <View style={{ borderRadius: Math.max(0, radius - 1), overflow: "hidden" }}>{items}</View>
      </Surface>
    );
  }
  return (
    <View
      {...props}
      style={[
        { gap: theme.space[ACCORDION_VARIANTS[variant].gap] },
        variant === "bordered" ? { borderWidth: 1, borderColor: theme.color.borderMuted, borderRadius: radius, overflow: "hidden" } : null,
        style,
      ]}
    >
      {items}
    </View>
  );
}

export interface AccordionItemProps extends Omit<ViewProps, "ref" | "role"> {
  value: string;
  disabled?: boolean;
  /** Overrides the group's color for this row. */
  color?: AccordionColor;
  ref?: Ref<ViewRef>;
}

export function AccordionItem({ value, disabled: own, color: ownColor, style, children, ...props }: AccordionItemProps) {
  const theme = useTheme();
  const root = useRequired(RootContext, "AccordionItem", "Accordion");
  const last = useContext(LastContext);
  const id = useId();
  const open = root.open.includes(value);
  const disabled = own ?? root.disabled;
  const color = ownColor ?? root.color;
  const item = useMemo(() => ({ value, open, disabled, color, id }), [value, open, disabled, color, id]);
  const radius = useCorner(theme.radius.card);
  const inside = <ItemContext.Provider value={item}>{children}</ItemContext.Provider>;
  const glass = useControlGlass();

  if (root.variant === "filled" && glass) {
    return (
      <Surface {...props} radius={radius} style={style}>
        <View style={{ borderRadius: radius, overflow: "hidden" }}>{inside}</View>
      </Surface>
    );
  }
  if (root.variant === "separated") {
    return (
      <Surface {...props} radius={radius} style={[{ borderWidth: 1, borderColor: open ? accordionPaint(theme, color).accent : theme.color.borderMuted }, style]}>
        <View style={{ borderRadius: Math.max(0, radius - 1), overflow: "hidden" }}>{inside}</View>
      </Surface>
    );
  }
  return (
    <View
      {...props}
      style={[
        ACCORDION_VARIANTS[root.variant].divided && !last ? { borderBottomWidth: 1, borderColor: theme.color.borderMuted } : null,
        root.variant === "filled" ? { borderRadius: radius, overflow: "hidden", backgroundColor: open ? theme.color.bgMuted : theme.color.bgSubtle } : null,
        style,
      ]}
    >
      {inside}
    </View>
  );
}

export interface AccordionTriggerProps extends Omit<PressableProps, "children" | "asChild"> {
  iconType?: AccordionIconType;
  iconPosition?: AccordionIconPosition;
  children?: ReactNode;
}

/** The row that opens its item. The whole row is the button. */
export function AccordionTrigger({ iconType, iconPosition, disabled, onPress, style, children, ...props }: AccordionTriggerProps) {
  const theme = useTheme();
  const root = useRequired(RootContext, "AccordionTrigger", "Accordion");
  const item = useRequired(ItemContext, "AccordionTrigger", "AccordionItem");
  const metrics = ACCORDION_SIZES[root.size];
  const frame = ACCORDION_VARIANTS[root.variant];
  const paint = accordionPaint(theme, item.color);
  return (
    <Pressable
      accessibilityRole="button"
      aria-expanded={item.open}
      {...(Platform.OS === "web" ? { "aria-controls": item.id } : null)}
      {...props}
      radius={root.variant === "ghost" ? theme.radius.navItem : 0}
      ringInset={root.variant !== "plain" && root.variant !== "ghost"}
      disabled={disabled ?? item.disabled}
      onPress={composeHandlers(onPress, () => root.toggle(item.value))}
      style={(state) => [
        styles.trigger,
        {
          flexDirection: (iconPosition ?? root.iconPosition) === "start" ? "row-reverse" : "row",
          minHeight: theme.targetMin,
          gap: theme.space[3],
          paddingVertical: theme.space[metrics.block ?? frame.block],
          paddingHorizontal: theme.space[frame.inline],
          backgroundColor: state.pressed || state.hovered ? paint.pressed : "transparent",
          opacity: disabled ?? item.disabled ? theme.opacity.disabled : 1,
        },
        typeof style === "function" ? style(state) : style,
      ]}
    >
      {(state) => (
        <>
          <View style={styles.label}>
            <Words size={metrics.title} color={state.pressed || state.hovered ? paint.ink : theme.color.text} title>{children}</Words>
          </View>
          <Indicator type={iconType ?? root.iconType} open={item.open} size={metrics.icon} color={item.open ? paint.openIcon : theme.color.iconMuted} />
        </>
      )}
    </Pressable>
  );
}

function Indicator({ type, open, size, color }: { type: AccordionIconType; open: boolean; size: number; color: string }) {
  const reduced = useReducedMotion();
  const turn = useSharedValue(open ? 1 : 0);
  const swap = useSharedValue(open ? 1 : 0);
  useEffect(() => {
    turn.value = springTo(open ? 1 : 0, open ? "press" : "quick", reduced);
    swap.value = fadeTo(open ? 1 : 0, "normal", "out", reduced);
  }, [open, reduced, turn, swap]);
  const whole = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value * 180}deg` }] }));
  const plus = useAnimatedStyle(() => ({ opacity: 1 - swap.value, transform: [{ rotate: `${turn.value * 90}deg` }] }));
  const minus = useAnimatedStyle(() => ({ opacity: swap.value, transform: [{ rotate: `${interpolate(turn.value, [0, 1], [-90, 0])}deg` }] }));
  const ink = useMemo(() => ({ color, iconSize: size }), [color, size]);
  if (type === "none") return null;
  return (
    <ContentStyleContext.Provider value={ink}>
      {type === "plus-minus" ? (
        <View style={{ width: size, height: size }}>
          <Animated.View style={[StyleSheet.absoluteFill, plus]}><Icon icon={IconPlus} stroke={1.75} /></Animated.View>
          <Animated.View style={[StyleSheet.absoluteFill, minus]}><Icon icon={IconMinus} stroke={1.75} /></Animated.View>
        </View>
      ) : (
        <Animated.View style={whole}><Icon icon={type === "arrow" ? IconArrowDown : type === "caret" ? IconCaretDownFilled : IconChevronDown} stroke={1.75} /></Animated.View>
      )}
    </ContentStyleContext.Provider>
  );
}

/** Plain words become one `Text`, which knows which side to start from. Anything else keeps its shape and inherits the style. */
function Words({ size, color, title = false, children }: { size: TextStep; color: string; title?: boolean; children: ReactNode }) {
  const theme = useTheme();
  const weight = title ? "medium" as const : "normal" as const;
  const leading = title ? "snug" as const : "relaxed" as const;
  const parts = Children.toArray(children);
  const value = useMemo(() => ({ color, text: theme.type(({ "1": "xs", "2": "sm" } as const)[size as "1"] ?? "base", weight, leading) }), [color, size, weight, leading, theme]);
  return (
    <ContentStyleContext.Provider value={value}>
      {parts.length > 0 && parts.every((part) => typeof part === "string" || typeof part === "number")
        ? <Text size={size} weight={weight} tone="inherit" style={{ lineHeight: value.text.lineHeight }}>{parts.join("")}</Text>
        : controlText(children)}
    </ContentStyleContext.Provider>
  );
}

export interface AccordionContentProps {
  /** Keeps closed content mounted, so its state survives. */
  forceMount?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export function AccordionContent({ forceMount, style, children }: AccordionContentProps) {
  const theme = useTheme();
  const root = useRequired(RootContext, "AccordionContent", "Accordion");
  const item = useRequired(ItemContext, "AccordionContent", "AccordionItem");
  const metrics = ACCORDION_SIZES[root.size];
  const frame = ACCORDION_VARIANTS[root.variant];
  const outer = useCorner(theme.radius.card);
  const framed = root.variant !== "plain" && root.variant !== "ghost";
  const words = <Words size={metrics.body} color={theme.color.textMuted}>{children}</Words>;
  return (
    <Collapse open={item.open} spring="slide" forceMount={forceMount} nativeID={item.id}>
      <View style={[{ paddingTop: theme.space[1], paddingBottom: theme.space[metrics.block ?? frame.block], paddingHorizontal: theme.space[frame.inline] }, style]}>
        {framed ? <CornerInside outer={outer} gap={theme.space[frame.inline] + 1}>{words}</CornerInside> : words}
      </View>
    </Collapse>
  );
}

const styles = StyleSheet.create({
  trigger: { alignItems: "center" },
  label: { flex: 1 },
});
