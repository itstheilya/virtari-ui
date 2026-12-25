import { createContext, useContext, useLayoutEffect, useMemo, useRef, type ReactNode, type Ref } from "react";
import { ScrollView, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { ContentStyleContext, Surface, controlText, useReducedMotion, useTheme, CornerInside } from "@virtari-packages/native-core";
import { Overlay, Pressable, Slot, useAnchor, usePresence, type AnchorAlign, type AnchorSide, type PressableProps } from "@virtari-packages/native-primitives";
import { mergeRefs, useControllableState, type ViewRef } from "@virtari-packages/native-utils";
import { POPOVER_MOTION, popoverMetrics, type PopoverSize } from "./Popover.tokens";

interface PopoverContextValue {
  open: boolean;
  setOpen: (open: boolean) => void;
  modal: boolean;
  triggerRef: { current: ViewRef | null };
  anchorRef: { current: ViewRef | null };
}
const PopoverContext = createContext<PopoverContextValue | null>(null);

function usePopover(part: string) {
  const popover = useContext(PopoverContext);
  if (!popover) throw new Error(`Virtari: ${part} must be used inside <Popover>.`);
  return popover;
}

export interface PopoverProps {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** Keeps screen readers and the Tab key inside while it is open. Turn it off for suggestions under a field that keeps focus. */
  modal?: boolean;
  children?: ReactNode;
}

export function Popover({ open: controlled, defaultOpen = false, onOpenChange, modal = true, children }: PopoverProps) {
  const [open, setOpen] = useControllableState({ value: controlled, defaultValue: defaultOpen, onChange: onOpenChange });
  const triggerRef = useRef<ViewRef | null>(null), anchorRef = useRef<ViewRef | null>(null);
  const value = useMemo(() => ({ open, setOpen, modal, triggerRef, anchorRef }), [open, setOpen, modal]);
  return <PopoverContext.Provider value={value}>{children}</PopoverContext.Provider>;
}

export interface PopoverTriggerProps extends Omit<PressableProps, "children"> {
  children?: ReactNode;
}
export type PopoverCloseProps = PopoverTriggerProps;

function Press({ asChild, children, ref, ...props }: PopoverTriggerProps) {
  if (asChild) return <Slot {...props} ref={ref as Ref<unknown>}>{children}</Slot>;
  return <Pressable accessibilityRole="button" {...props} ref={ref}>{controlText(children)}</Pressable>;
}

/** Opens and closes it. `asChild` puts the behaviour on your own button. */
export function PopoverTrigger({ onPress, ref, accessibilityState, ...props }: PopoverTriggerProps) {
  const { open, setOpen, triggerRef } = usePopover("PopoverTrigger");
  const attach = useMemo(() => mergeRefs<ViewRef>(triggerRef, ref), [triggerRef, ref]);
  return (
    <Press
      {...props}
      ref={attach}
      accessibilityState={{ ...accessibilityState, expanded: open }}
      onPress={(event) => { onPress?.(event); if (!event?.defaultPrevented) setOpen(!open); }}
    />
  );
}

export function PopoverClose({ onPress, ...props }: PopoverCloseProps) {
  const { setOpen } = usePopover("PopoverClose");
  return <Press {...props} onPress={(event) => { onPress?.(event); if (!event?.defaultPrevented) setOpen(false); }} />;
}

export interface PopoverAnchorProps extends ViewProps {
  asChild?: boolean;
  ref?: Ref<ViewRef>;
}

/** Places the popover next to this instead of the trigger. */
export function PopoverAnchor({ asChild = false, ref, children, ...props }: PopoverAnchorProps) {
  const { anchorRef } = usePopover("PopoverAnchor");
  const attach = useMemo(() => mergeRefs<ViewRef>(anchorRef, ref), [anchorRef, ref]);
  if (asChild) return <Slot {...props} ref={attach as Ref<unknown>}>{children}</Slot>;
  return <View collapsable={false} {...props} ref={attach}>{children}</View>;
}

export interface PopoverContentProps extends Omit<ViewProps, "ref" | "style"> {
  /** Widest it may grow: sm 256, md 320, lg 384, xl 512, and never wider than the screen. */
  size?: PopoverSize;
  /** Preferred side. It flips when there is no room. */
  side?: AnchorSide;
  align?: AnchorAlign;
  sideOffset?: number;
  alignOffset?: number;
  /** Space kept to the screen edge. */
  collisionPadding?: number;
  /** At least as wide as the trigger. */
  matchWidth?: boolean;
  style?: StyleProp<ViewStyle>;
  /** Inside the scroll area. Set `padding: 0` for content that runs to the edge. */
  contentStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export function PopoverContent({ size = "md", side = "bottom", align = "center", sideOffset = 4, alignOffset, collisionPadding, matchWidth, style, contentStyle, children, ref, ...props }: PopoverContentProps) {
  const context = usePopover("PopoverContent");
  const { open, setOpen, modal, triggerRef, anchorRef } = context;
  const theme = useTheme();
  const reduced = useReducedMotion();
  const anchor = useAnchor({ open, side, align, sideOffset, alignOffset, collisionPadding, matchWidth });
  const { triggerRef: placeAt } = anchor;
  // Runs before the anchor measures.
  useLayoutEffect(() => { if (open) placeAt.current = anchorRef.current ?? triggerRef.current; }, [open, placeAt, anchorRef, triggerRef]);
  const { mounted, progress, opacity } = usePresence(open, { spring: POPOVER_MOTION.spring, exit: POPOVER_MOTION.time, ready: anchor.ready });
  const pose = useAnimatedStyle(() => ({
    opacity: opacity.value,
    transform: [{ scale: reduced ? 1 : 1 - (1 - progress.value) * (1 - (open ? POPOVER_MOTION.enter : POPOVER_MOTION.exit)) }],
  }));

  // It closes from where it was, though the anchor lets go of its measurements at once.
  const last = useRef(anchor.style);
  if (anchor.ready) last.current = anchor.style;
  const { transformOrigin, ...place } = open ? anchor.style : last.current;
  const content = useMemo(() => ({ color: theme.color.text, text: theme.type("sm") }), [theme]);
  if (!mounted) return null;

  const { min, max, padding } = popoverMetrics(theme, size);
  const widest = Math.min(max, typeof place.maxWidth === "number" ? place.maxWidth : max);
  const narrowest = Math.min(widest, Math.max(min, typeof place.minWidth === "number" ? place.minWidth : 0));
  return (
    <Overlay
      open={open}
      modal={modal}
      // Not the popover layer: a select or menu opened from inside has to land on top.
      layer={theme.layer.dropdown}
      triggerRef={triggerRef}
      onDismiss={() => setOpen(false)}
    >
      <View onLayout={anchor.onContentLayout} style={[place, { minWidth: narrowest, maxWidth: Math.max(widest, narrowest) }]}>
        <Animated.View
          role="dialog"
          onAccessibilityEscape={() => setOpen(false)}
          {...props}
          ref={ref as never}
          style={[styles.shrink, transformOrigin ? { transformOrigin } : null, pose]}
        >
          <Surface role="overlay" radius={theme.radius.surface} style={[styles.shrink, style]}>
            <ScrollView
              alwaysBounceVertical={false}
              keyboardShouldPersistTaps="handled"
              style={[styles.scroll, { borderRadius: Math.max(0, theme.radius.surface - 1) }]}
              contentContainerStyle={[{ padding }, contentStyle]}
            >
              <PopoverContext.Provider value={context}>
                <ContentStyleContext.Provider value={content}><CornerInside outer={theme.radius.surface} gap={padding}>{controlText(children)}</CornerInside></ContentStyleContext.Provider>
              </PopoverContext.Provider>
            </ScrollView>
          </Surface>
        </Animated.View>
      </View>
    </Overlay>
  );
}

const styles = StyleSheet.create({
  shrink: { flexShrink: 1, minHeight: 0 },
  scroll: { flexGrow: 0, flexShrink: 1 },
});
