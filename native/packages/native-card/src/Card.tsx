import { Children, Fragment, cloneElement, createContext, isValidElement, useContext, useMemo, type ReactElement, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { Surface, controlText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { PRESS_SCALE, Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { Heading, Text, type HeadingProps, type TextProps } from "@virtari-packages/native-text";
import { composeHandlers, springTo, withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import { CARD_SIZES, cardPaint, nestedRadius, readingWidth, type CardSize, type CardVariant } from "./Card.tokens";

const AnimatedSurface = Animated.createAnimatedComponent(Surface);

interface CardScope {
  size: CardSize;
  depth: number;
  /** Largest radius that is concentric for a card placed here. */
  radius: number;
}
const CardContext = createContext<CardScope | null>(null);
/** Where a section stands in its card. Null when it is not a direct child, because then the card has padded already. */
const SectionContext = createContext<{ first: boolean; last: boolean } | null>(null);

export interface CardProps extends Omit<PressableProps, "children" | "style" | "scale" | "light" | "radius" | "ring" | "ringInset" | "asChild"> {
  /** `surface` follows the theme's surface style. */
  variant?: CardVariant;
  size?: CardSize;
  /** The whole card is one button. On by itself when there is an `onPress`. */
  interactive?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

export function Card({ variant = "surface", size = "md", onPress, onLongPress, interactive = !!(onPress || onLongPress), onPressIn, onPressOut, style, children, ref, ...props }: CardProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const parent = useContext(CardContext);
  const depth = parent ? parent.depth + 1 : 0;
  const radius = Math.min(theme.radius.card, parent?.radius ?? theme.radius.card);
  const metrics = CARD_SIZES[size];

  const scale = useSharedValue(1);
  const press = useAnimatedStyle(() => ({ transform: [{ scale: scale.value }] }));

  const parts = flatten(children);
  const sectioned = parts.some(isSection);
  const inset = sectioned ? 0 : theme.space[metrics.inline];
  const scope = useMemo<CardScope>(() => ({ size, depth, radius: nestedRadius(theme, radius, inset) }), [size, depth, theme, radius, inset]);
  const content = (
    <CardContext.Provider value={scope}>
      {sectioned ? parts.map((part, index) => {
        const last = index === parts.length - 1;
        return isSection(part)
          ? <SectionContext.Provider key={part.key ?? index} value={index === 0 ? (last ? ONLY : FIRST) : last ? LAST : MIDDLE}>{part}</SectionContext.Provider>
          : <Fragment key={isValidElement(part) ? part.key ?? index : index}>{controlText(part)}</Fragment>;
      }) : (
        <SectionContext.Provider value={null}>
          <View style={{ paddingHorizontal: theme.space[metrics.inline], paddingVertical: theme.space[metrics.block], flexGrow: 1 }}>{controlText(children)}</View>
        </SectionContext.Provider>
      )}
    </CardContext.Provider>
  );
  const inner = interactive ? (
    <Pressable
      accessibilityRole="button"
      {...props}
      ref={ref}
      onPress={onPress}
      onLongPress={onLongPress}
      onPressIn={composeHandlers(onPressIn, () => { scale.value = reduced ? 1 : springTo(PRESS_SCALE.card, "quick"); })}
      onPressOut={composeHandlers(onPressOut, () => { scale.value = springTo(1, "press", reduced); })}
      // Softer than on a button, because small muted text sits on it.
      light={withAlpha(theme.color.text, 0.35)}
      ringInset
      radius={radius}
      style={styles.fill}
    >
      {content}
    </Pressable>
  ) : content;

  const own = interactive ? null : { ...props as object, ref };
  const box = [styles.root, props.disabled ? { opacity: theme.opacity.disabled } : null, style, interactive ? press : null];
  if (variant === "surface" && depth === 0) return <AnimatedSurface {...own} radius={radius} style={box}>{inner}</AnimatedSurface>;
  return <Animated.View {...own} style={[{ borderWidth: 1, borderRadius: radius }, cardPaint(theme, variant, depth), box]}>{inner}</Animated.View>;
}

const FIRST = { first: true, last: false }, LAST = { first: false, last: true }, MIDDLE = { first: false, last: false }, ONLY = { first: true, last: true };

/** Fragments opened up, with keys that stay unique. */
function flatten(children: ReactNode, prefix = ""): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [child];
    const key = `${prefix}${child.key}`;
    return child.type === Fragment ? flatten(child.props.children, key) : [cloneElement(child, { key })];
  });
}
const isSection = (child: ReactNode): child is ReactElement => isValidElement(child) && (child.type === CardHeader || child.type === CardContent || child.type === CardFooter);

const useCard = () => useContext(CardContext)?.size ?? "md";

export interface CardSectionProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}

function Section({ style, children, ref, ...props }: CardSectionProps) {
  const theme = useTheme();
  const card = useContext(CardContext);
  const place = useContext(SectionContext);
  const metrics = CARD_SIZES[card?.size ?? "md"];
  const inset = place ? theme.space[metrics.inline] : 0;
  const scope = useMemo(() => (card ? { ...card, radius: nestedRadius(theme, card.radius, inset) } : null), [card, theme, inset]);
  return (
    <View
      {...props}
      ref={ref}
      style={[
        place ? { paddingHorizontal: inset, paddingTop: theme.space[place.first ? metrics.block : metrics.section], paddingBottom: place.last ? theme.space[metrics.block] : 0 } : null,
        style,
      ]}
    >
      <SectionContext.Provider value={null}>
        <CardContext.Provider value={scope}>{controlText(children)}</CardContext.Provider>
      </SectionContext.Provider>
    </View>
  );
}

export type CardHeaderProps = CardSectionProps;
export function CardHeader({ style, ...props }: CardHeaderProps) {
  const theme = useTheme();
  return <Section {...props} style={[{ gap: theme.space[CARD_SIZES[useCard()].header] }, style]} />;
}

/** In a card as wide as a tablet, lines of words stop at a reading width. Centred or end-aligned text keeps the full width, and `style` wins. */
function useMeasure(align: TextProps["align"]) {
  const theme = useTheme();
  return align === undefined || align === "start" ? { maxWidth: readingWidth(theme) } : null;
}

export type CardTitleProps = HeadingProps;
/** A heading. Set `level` to fit the screen's outline; the size follows the card. */
export function CardTitle({ level = 3, style, ...props }: CardTitleProps) {
  return <Heading level={level} size={CARD_SIZES[useCard()].title} leading="tight" {...props} style={[useMeasure(props.align), style]} />;
}

export type CardDescriptionProps = TextProps;
export function CardDescription({ style, ...props }: CardDescriptionProps) {
  return <Text size={CARD_SIZES[useCard()].description} tone="muted" {...props} style={[useMeasure(props.align), style]} />;
}

export type CardContentProps = CardSectionProps;
export function CardContent(props: CardContentProps) {
  return <Section {...props} />;
}

export type CardFooterProps = CardSectionProps;
/** Actions in a row that wraps. */
export function CardFooter({ style, ...props }: CardFooterProps) {
  const theme = useTheme();
  return <Section {...props} style={[styles.footer, { gap: theme.space[CARD_SIZES[useCard()].footer] }, style]} />;
}

const styles = StyleSheet.create({
  root: { overflow: "hidden", minWidth: 0 },
  fill: { flexGrow: 1 },
  footer: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
});
