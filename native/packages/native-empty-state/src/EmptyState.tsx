import { Children, Fragment, cloneElement, createContext, isValidElement, useContext, useEffect, useMemo, type ReactNode, type Ref } from "react";
import { StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { ReduceMotion, useAnimatedStyle, useSharedValue, withDelay } from "react-native-reanimated";
import { ContentStyleContext, controlText, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Heading, Text, type HeadingProps, type TextProps } from "@virtari-packages/native-text";
import { fadeTo, springTo, type ViewRef } from "@virtari-packages/native-utils";
import { EMPTY_STATE_SIZES, ENTRANCE, type EmptyStateOrientation, type EmptyStateSize } from "./EmptyState.tokens";

const EmptyStateContext = createContext<{ size: EmptyStateSize; orientation: EmptyStateOrientation }>({ size: "md", orientation: "vertical" });

export interface EmptyStateProps extends Omit<ViewProps, "ref"> {
  size?: EmptyStateSize;
  /** `horizontal` puts the icon beside the words, for a narrow band inside a page. */
  orientation?: EmptyStateOrientation;
  ref?: Ref<ViewRef>;
}

export function EmptyState({ size = "md", orientation = "vertical", style, children, ref, ...props }: EmptyStateProps) {
  const theme = useTheme();
  const metrics = EMPTY_STATE_SIZES[size];
  const horizontal = orientation === "horizontal";
  const parts = flatten(children);
  const isIcon = (part: ReactNode) => isValidElement(part) && part.type === EmptyStateIcon;
  const value = useMemo(() => ({ size, orientation }), [size, orientation]);
  return (
    <EmptyStateContext.Provider value={value}>
      <View
        {...props}
        ref={ref}
        style={[
          { padding: theme.space[metrics.padding], gap: theme.space[metrics.gap], maxWidth: metrics.maxWidth },
          horizontal ? styles.horizontal : styles.vertical,
          style,
        ]}
      >
        {horizontal ? parts.filter(isIcon) : null}
        {horizontal ? <View style={[styles.words, { gap: theme.space[metrics.gap] }]}>{group(parts.filter((part) => !isIcon(part)), theme.space[metrics.words], false)}</View> : group(parts, theme.space[metrics.words], true)}
      </View>
    </EmptyStateContext.Provider>
  );
}

/** Fragments opened up, with keys that stay unique. */
function flatten(children: ReactNode, prefix = ""): ReactNode[] {
  return Children.toArray(children).flatMap((child) => {
    if (!isValidElement<{ children?: ReactNode }>(child)) return [child];
    const key = `${prefix}${child.key}`;
    return child.type === Fragment ? flatten(child.props.children, key) : [cloneElement(child, { key })];
  });
}

/** Title and description stand closer together than the rest. */
function group(parts: ReactNode[], gap: number, centered: boolean): ReactNode {
  const isWords = (part: ReactNode) => isValidElement(part) && (part.type === EmptyStateTitle || part.type === EmptyStateDescription);
  const first = parts.findIndex(isWords);
  const words = parts.filter(isWords);
  if (first < 0) return controlText(parts);
  return (
    <>
      {controlText(parts.slice(0, first))}
      <View style={[centered ? styles.centered : null, { gap }]}>{words}</View>
      {controlText(parts.slice(first).filter((part) => !isWords(part)))}
    </>
  );
}

function Rise({ order, icon = false, style, children }: { order: number; icon?: boolean; style?: StyleProp<ViewStyle>; children: ReactNode }) {
  const reduced = useReducedMotion();
  const move = useSharedValue(reduced ? 1 : 0);
  const fade = useSharedValue(reduced ? 1 : 0);
  useEffect(() => {
    const delay = order * ENTRANCE.stagger;
    if (reduced) { move.value = 1; fade.value = 1; return; }
    move.value = withDelay(delay, icon ? springTo(1, "press") : fadeTo(1, ENTRANCE.riseTime, "fluid"), ReduceMotion.Never);
    fade.value = withDelay(delay, fadeTo(1, ENTRANCE.fadeTime), ReduceMotion.Never);
  }, [reduced, order, icon, move, fade]);
  const enter = useAnimatedStyle(() => ({
    opacity: fade.value,
    transform: icon ? [{ scale: ENTRANCE.iconScale + (1 - ENTRANCE.iconScale) * move.value }] : [{ translateY: (1 - move.value) * ENTRANCE.rise }],
  }));
  return <Animated.View style={[style, enter]}>{children}</Animated.View>;
}

export interface EmptyStateIconProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
/** A picture of what is missing. Decoration: a reader skips it. */
export function EmptyStateIcon({ children, ref, ...props }: EmptyStateIconProps) {
  const theme = useTheme();
  const { size } = useContext(EmptyStateContext);
  const content = useMemo(() => ({ color: theme.color.iconSubtle, iconSize: EMPTY_STATE_SIZES[size].icon }), [theme, size]);
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden {...props} ref={ref}>
      <Rise order={0} icon><ContentStyleContext.Provider value={content}>{children}</ContentStyleContext.Provider></Rise>
    </View>
  );
}

export type EmptyStateTitleProps = HeadingProps;
/** A heading. Set `level` to fit the screen's outline; the size follows the empty state. */
export function EmptyStateTitle({ level = 3, ...props }: EmptyStateTitleProps) {
  const { size, orientation } = useContext(EmptyStateContext);
  return <Rise order={1}><Heading level={level} size={EMPTY_STATE_SIZES[size].title} leading="snug" align={orientation === "vertical" ? "center" : "start"} {...props} /></Rise>;
}

export type EmptyStateDescriptionProps = TextProps;
export function EmptyStateDescription(props: EmptyStateDescriptionProps) {
  const { size, orientation } = useContext(EmptyStateContext);
  return <Rise order={2}><Text size={EMPTY_STATE_SIZES[size].description} tone="muted" align={orientation === "vertical" ? "center" : "start"} {...props} /></Rise>;
}

export interface EmptyStateActionsProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
export function EmptyStateActions({ style, children, ref, ...props }: EmptyStateActionsProps) {
  const theme = useTheme();
  const { orientation } = useContext(EmptyStateContext);
  return (
    <Rise order={3}>
      <View {...props} ref={ref} style={[styles.actions, { gap: theme.space[3], justifyContent: orientation === "vertical" ? "center" : "flex-start" }, style]}>{children}</View>
    </Rise>
  );
}

const styles = StyleSheet.create({
  vertical: { alignItems: "center", justifyContent: "center", alignSelf: "center" },
  horizontal: { flexDirection: "row", alignItems: "flex-start" },
  words: { flexShrink: 1, flexGrow: 1, alignItems: "flex-start" },
  centered: { alignItems: "center" },
  actions: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
});
