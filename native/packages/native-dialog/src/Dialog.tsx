import { createContext, useContext, useMemo, type ReactNode, type Ref } from "react";
import { Platform, StyleSheet, View, type ScrollViewProps, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, Surface, controlText, useDirection, useReducedMotion, useTheme, CornerInside } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Overlay, Pressable, usePresence, useWindowClass, type PressableProps } from "@virtari-packages/native-primitives";
import { Heading, Text, type HeadingProps, type TextProps } from "@virtari-packages/native-text";
import { withAlpha, type ViewRef } from "@virtari-packages/native-utils";
import {
  DIALOG_BACKDROP, DIALOG_CLOSE, DIALOG_MOTION, DIALOG_STRIP, dialogMetrics, intentColor,
  type DialogAnimation, type DialogBackdrop, type DialogHeaderVariant, type DialogIntent, type DialogMetrics, type DialogSize,
} from "./Dialog.tokens";
import { ModalScroll, useScrollState } from "./ModalScroll";
import { useModalArea } from "./area";
import {
  ModalClose, ModalContext, ModalTrigger, SectionContext, useModalContext, useModalRoot, useSection, useSections,
  type ModalRootOptions, type ModalTriggerProps,
} from "./disclosure";

interface PanelContextValue extends DialogMetrics { keyboard: number; stacked: boolean; full: boolean }
const PanelContext = createContext<PanelContextValue | null>(null);

function usePanel(part: string) {
  const panel = useContext(PanelContext);
  if (!panel) throw new Error(`Virtari: ${part} must be used inside <DialogContent>.`);
  return panel;
}

export interface DialogProps extends ModalRootOptions {
  children?: ReactNode;
}

export function Dialog({ children, ...options }: DialogProps) {
  return <ModalContext.Provider value={useModalRoot(options)}>{children}</ModalContext.Provider>;
}

export type DialogTriggerProps = ModalTriggerProps;
export type DialogCloseProps = ModalTriggerProps;
export const DialogTrigger = ModalTrigger;
export const DialogClose = ModalClose;

export interface DialogContentProps extends Omit<ViewProps, "role" | "ref" | "style"> {
  role?: "dialog" | "alertdialog";
  /** Widest it may be: sm 384, md 512, lg 768, xl 1024, or the whole screen. */
  size?: DialogSize;
  animation?: DialogAnimation;
  /** Colored strip along the top. The title still has to say what it means. */
  intent?: DialogIntent;
  backdrop?: DialogBackdrop;
  /** Fills the window when it is narrow or short: a phone either way up, or a small split window. */
  responsive?: boolean;
  showCloseButton?: boolean;
  closeButtonLabel?: string;
  preventCloseOnOutsideClick?: boolean;
  /** Also blocks the Android back button. */
  preventCloseOnEscape?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

export function DialogContent(props: DialogContentProps) {
  const { animation = "scale", size = "md", responsive = false } = props;
  const context = useModalContext("DialogContent");
  const theme = useTheme();
  const { width, short } = useWindowClass();
  const full = size === "full" || (responsive && (width <= theme.breakpoint.sm || short));
  const motion = DIALOG_MOTION[full && animation !== "none" ? "full" : animation];
  const presence = usePresence(context.open, { spring: motion.spring, exit: motion.time });
  if (!presence.mounted) return null;
  return <Panel {...props} context={context} full={full} motion={motion} presence={presence} />;
}

interface PanelProps extends DialogContentProps {
  context: ReturnType<typeof useModalContext>;
  full: boolean;
  motion: (typeof DIALOG_MOTION)["full"];
  presence: ReturnType<typeof usePresence>;
}

function Panel({
  context, full, motion, presence, size = "md", animation: _animation, responsive: _responsive, role = "dialog", intent = "default", backdrop = "default",
  showCloseButton = false, closeButtonLabel = "Close", preventCloseOnOutsideClick = false, preventCloseOnEscape = false, style, children, ref, ...props
}: PanelProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const insets = useSafeAreaInsets();
  const { fontScale, short } = useWindowClass();
  const area = useModalArea(context.open);
  const { open, setOpen } = context;
  const { progress, opacity } = presence;
  const sections = useSections();
  const has = sections.sections;
  const scroll = useScrollState();
  const metrics = dialogMetrics(theme, size);
  const strip = intentColor(theme, intent);
  const slotted = !!has.header || !!has.body;

  const margin = full ? 0 : short ? theme.space[2] : theme.space[4];
  const top = full ? 0 : insets.top + margin;
  const rest = full ? 0 : insets.bottom + margin;
  // A notch is on a physical side, whichever way the text runs. A full dialog keeps its content clear of it instead.
  const left = full ? 0 : Math.max(insets.left, margin), right = full ? 0 : Math.max(insets.right, margin);
  const bottom = Math.max(rest, area.keyboard + margin);
  const width = Math.min(metrics.width, area.width - left - right);
  const border = full ? 0 : 2;
  const safe = full ? { top: insets.top, bottom: area.keyboard ? 0 : insets.bottom, left: insets.left, right: insets.right } : { top: 0, bottom: 0, left: 0, right: 0 };
  const room = area.height - top - bottom - border - safe.top - safe.bottom;

  const strength = DIALOG_BACKDROP[backdrop];
  const scrim = useDerivedValue(() => opacity.value * strength);
  const lift = useAnimatedStyle(() => ({ paddingBottom: Math.max(rest, area.keyboardInset.value + margin) }));
  const pose = useAnimatedStyle(() => {
    const away = reduced ? 0 : 1 - progress.value;
    return {
      opacity: opacity.value,
      transform: [
        { translateY: away * motion.shift * (open ? 1 : 0.5) },
        { scale: 1 - away * (1 - (open ? motion.enter : motion.exit)) },
      ],
    };
  });

  const panel = useMemo<PanelContextValue>(
    () => ({ ...metrics, keyboard: area.keyboard, stacked: width < theme.layout.surfaceWidthXs || fontScale > 1.3, full }),
    // The metrics are a function of theme and size.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [theme, size, area.keyboard, width, fontScale, full],
  );
  const radius = full ? 0 : theme.radius[role === "alertdialog" ? "alertDialog" : "dialog"];

  return (
    <Overlay
      open={open}
      modal
      layer={theme.layer.modal}
      scrim={scrim}
      triggerRef={context.triggerRef}
      onDismiss={() => setOpen(false)}
      dismissOnPressOutside={!preventCloseOnOutsideClick}
      dismissOnBack={!preventCloseOnEscape}
    >
      <View ref={area.ref} onLayout={area.onLayout} pointerEvents="box-none" style={StyleSheet.absoluteFill}>
        <Animated.View pointerEvents="box-none" style={[styles.place, { paddingTop: top, paddingLeft: left, paddingRight: right }, lift]}>
          <Animated.View
            onAccessibilityEscape={preventCloseOnEscape ? undefined : () => setOpen(false)}
            aria-labelledby={has.title ? context.titleId : undefined}
            {...(Platform.OS === "web" ? { "aria-modal": true, ...(has.description ? { "aria-describedby": context.descriptionId } : null) } : null)}
            {...props}
            ref={ref as never}
            role={role}
            style={[{ width: full ? "100%" : width }, full ? styles.fill : styles.shrink, pose]}
          >
            <Surface role="overlay" piece="sheet" radius={radius} flat={full} flush={full} style={[full ? styles.fill : styles.shrink, style]}>
              <View style={[full ? styles.fill : styles.shrink, { borderRadius: Math.max(0, radius - 1), overflow: "hidden", paddingTop: safe.top, paddingBottom: safe.bottom, paddingLeft: safe.left, paddingRight: safe.right }]}>
                <ModalContext.Provider value={context}>
                  <SectionContext.Provider value={sections}>
                    <PanelContext.Provider value={panel}>
                      <ModalScroll
                        state={scroll}
                        keyboard={slotted ? 0 : area.keyboard}
                        // A DialogBody scrolls by itself between a fixed header and footer.
                        scrollEnabled={!has.body}
                        contentContainerStyle={[
                          slotted ? null : { padding: metrics.padding, gap: metrics.gap },
                          has.body ? { maxHeight: room } : null,
                          full ? { minHeight: room } : null,
                        ]}
                      >
                        <CornerInside outer={radius} gap={metrics.padding}>{controlText(children)}</CornerInside>
                      </ModalScroll>
                      {showCloseButton ? <DialogCloseIcon accessibilityLabel={closeButtonLabel} /> : null}
                    </PanelContext.Provider>
                  </SectionContext.Provider>
                </ModalContext.Provider>
                {strip ? <View pointerEvents="none" style={[styles.strip, { backgroundColor: strip }]} /> : null}
              </View>
            </Surface>
          </Animated.View>
        </Animated.View>
      </View>
    </Overlay>
  );
}

export interface DialogHeaderProps extends ViewProps {
  /** `bordered` adds a line below. A plain header gets one while content scrolls under it. */
  variant?: DialogHeaderVariant;
}

export function DialogHeader({ variant = "plain", style, children, ...props }: DialogHeaderProps) {
  const theme = useTheme();
  const { padding, gap } = usePanel("DialogHeader");
  const { body, footer } = useSection("header");
  const bordered = variant === "bordered";
  return (
    <View
      {...props}
      style={[
        { flexShrink: 0, gap: theme.spacing.labelGap, paddingHorizontal: padding, paddingTop: padding, paddingBottom: body && !bordered ? 0 : body || footer ? gap : padding },
        bordered ? { borderBottomWidth: 1, borderBottomColor: theme.color.borderMuted } : null,
        style,
      ]}
    >
      {controlText(children)}
    </View>
  );
}

export interface DialogBodyProps extends Omit<ScrollViewProps, "onScroll" | "ref"> {}

/** Scrolls when the dialog is taller than the space left above the keyboard. */
export function DialogBody({ contentContainerStyle, children, ...props }: DialogBodyProps) {
  const theme = useTheme();
  const { padding, gap, keyboard } = usePanel("DialogBody");
  const { header, footer } = useSection("body");
  const scroll = useScrollState();
  const content = useMemo(() => ({ color: theme.color.text, text: theme.type("sm") }), [theme]);
  return (
    <ModalScroll
      {...props}
      state={scroll}
      keyboard={keyboard}
      edge={!!header}
      contentContainerStyle={[{ paddingHorizontal: padding, paddingTop: header ? gap : padding, paddingBottom: footer ? gap : padding }, contentContainerStyle]}
    >
      <ContentStyleContext.Provider value={content}>{controlText(children)}</ContentStyleContext.Provider>
    </ModalScroll>
  );
}

/** Actions at the end of the row, the main one last. They stack, main one on top, when there is no room. */
export function DialogFooter({ style, children, ...props }: ViewProps) {
  const theme = useTheme();
  const { padding, gap, stacked } = usePanel("DialogFooter");
  const { header, body } = useSection("footer");
  return (
    <View
      {...props}
      style={[
        stacked ? { flexDirection: "column-reverse" } : { flexDirection: "row", flexWrap: "wrap-reverse", justifyContent: "flex-end", alignItems: "center" },
        { flexShrink: 0, gap: theme.space[3] },
        header || body ? { paddingHorizontal: padding, paddingTop: gap, paddingBottom: padding, borderTopWidth: 1, borderTopColor: theme.color.borderMuted } : null,
        style,
      ]}
    >
      {children}
    </View>
  );
}

export type DialogTitleProps = HeadingProps;

export function DialogTitle({ style, ...props }: DialogTitleProps) {
  const theme = useTheme();
  const { titleId } = useModalContext("DialogTitle");
  const { title, padding } = usePanel("DialogTitle");
  const { close } = useSection("title");
  const clear = close ? DIALOG_CLOSE.inset + DIALOG_CLOSE.box + theme.spacing.clusterGap - padding : 0;
  return <Heading level={2} size={title} {...props} nativeID={titleId} style={[{ paddingEnd: clear }, style]} />;
}

export type DialogDescriptionProps = TextProps;

export function DialogDescription(props: DialogDescriptionProps) {
  const { descriptionId } = useModalContext("DialogDescription");
  useSection("description");
  return <Text size="2" tone="muted" {...props} nativeID={descriptionId} />;
}

export interface DialogCloseIconProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "asChild" | "style"> {
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/** The round X in the top corner. `showCloseButton` draws one for you. */
export function DialogCloseIcon({ accessibilityLabel = "Close", onPress, style, children, ...props }: DialogCloseIconProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const { setOpen } = useModalContext("DialogCloseIcon");
  const { full } = usePanel("DialogCloseIcon");
  const rtl = useDirection() === "rtl";
  const side = full ? (rtl ? insets.left : insets.right) : 0;
  useSection("close");
  const { box, icon, inset } = DIALOG_CLOSE;
  const ink = theme.color.textMuted;
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      accessibilityLabel={accessibilityLabel}
      onPress={(event) => { onPress?.(event); if (!event?.defaultPrevented) setOpen(false); }}
      scale="icon"
      radius={theme.radius.full}
      style={({ pressed, hovered }) => [
        styles.close,
        { top: inset + (full ? insets.top : 0), end: inset + side, width: box, height: box, backgroundColor: pressed || hovered ? withAlpha(theme.color.text, 0.1) : "transparent" },
        style,
      ]}
    >
      <ContentStyleContext.Provider value={{ color: ink, iconSize: icon }}>
        {children ?? <Icon icon={IconX} size={icon} stroke={1.75} />}
      </ContentStyleContext.Provider>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  place: { flex: 1, alignItems: "center", justifyContent: "center" },
  shrink: { flexShrink: 1, minHeight: 0 },
  fill: { flex: 1, minHeight: 0 },
  strip: { position: "absolute", top: 0, start: 0, end: 0, height: DIALOG_STRIP },
  close: { position: "absolute", alignItems: "center", justifyContent: "center" },
});
