import { createContext, useContext, useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Platform, ScrollView, StyleSheet, View, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import { ContentStyleContext, controlText, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@virtari-packages/native-collapsible";
import { Icon } from "@virtari-packages/native-icons";
import { useWindowClass } from "@virtari-packages/native-primitives";
import { Heading, Text, type HeadingProps, type TextProps } from "@virtari-packages/native-text";
import { mergeRefs, springTo, type TextRef, type ViewRef } from "@virtari-packages/native-utils";
import { ERROR_PAGE } from "./ErrorPage.tokens";

/** `screen` takes the whole window and scrolls. `region` fills the space its parent has left. */
export type ErrorPageFill = "screen" | "region";

interface ErrorPageContextValue { fill: ErrorPageFill; title: { current: TextRef | null } }
export const ErrorPageContext = createContext<ErrorPageContextValue>({ fill: "screen", title: { current: null } });

export interface ErrorPageProps extends Omit<ViewProps, "ref"> {
  fill?: ErrorPageFill;
  /** Moves the screen reader to the title when the page appears. For an error that replaces what a person was using. */
  focusOnMount?: boolean;
  /** Stays at the bottom without moving the message off center: `ErrorPageDetails`, a status link. */
  footer?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** A whole screen, or a whole region, that says what went wrong and what to do next. */
export function ErrorPage({ fill = "screen", focusOnMount = false, footer, style, children, ref, ...props }: ErrorPageProps) {
  const theme = useTheme();
  const insets = useSafeAreaInsets();
  const title = useRef<TextRef | null>(null);
  const [footerHeight, setFooterHeight] = useState(0);
  const value = useMemo(() => ({ fill, title }), [fill]);
  const screen = fill === "screen";

  useEffect(() => {
    if (!focusOnMount || !title.current) return;
    if (Platform.OS === "web") (title.current as unknown as HTMLElement).focus({ preventScroll: true });
    else AccessibilityInfo.sendAccessibilityEvent(title.current as never, "focus");
  }, [focusOnMount]);

  // The free space above and the footer below share what is left, so the message
  // is in the exact middle. The footer is never smaller than what it holds.
  const page = (
    <View
      {...props}
      ref={ref}
      style={[
        styles.page,
        {
          paddingTop: theme.space[8] + (screen ? insets.top : 0),
          paddingBottom: theme.space[8] + (screen ? insets.bottom : 0),
          paddingHorizontal: theme.space[6] + (screen ? Math.max(insets.left, insets.right) : 0),
          minHeight: screen ? undefined : ERROR_PAGE.regionHeight,
        },
        style,
      ]}
    >
      <View style={styles.share} />
      <View style={[styles.body, { gap: theme.space[2] }]}>{controlText(children)}</View>
      <View style={[styles.share, styles.footer, { minHeight: footer ? footerHeight : 0 }]}>
        {footer ? (
          <View style={[styles.footerContent, { paddingTop: theme.space[8] }]} onLayout={(event) => setFooterHeight(event.nativeEvent.layout.height)}>
            {controlText(footer)}
          </View>
        ) : null}
      </View>
    </View>
  );
  return (
    <ErrorPageContext.Provider value={value}>
      {screen ? <ScrollView style={styles.scroll} contentContainerStyle={styles.scrolled}>{page}</ScrollView> : page}
    </ErrorPageContext.Provider>
  );
}

export interface ErrorPageMediaProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
/** The picture above the words: an `ErrorPageArt` or an icon. A reader skips it. */
export function ErrorPageMedia({ style, children, ...props }: ErrorPageMediaProps) {
  const theme = useTheme();
  const content = useMemo(() => ({ color: theme.color.iconSubtle, iconSize: ERROR_PAGE.iconSize }), [theme]);
  return (
    <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden {...props} style={[{ paddingBottom: theme.space[4] }, style]}>
      <ContentStyleContext.Provider value={content}>{children}</ContentStyleContext.Provider>
    </View>
  );
}

export type ErrorPageCodeProps = TextProps;
/** The status, small, above the title: "Error 404". */
export function ErrorPageCode({ style, ...props }: ErrorPageCodeProps) {
  return <Text size="2" weight="medium" tone="muted" align="center" {...props} style={[styles.words, style]} />;
}

export type ErrorPageTitleProps = HeadingProps;
/** A level 1 heading on a screen. Set `level` inside a screen that has its own title. */
export function ErrorPageTitle({ level = 1, style, ref, ...props }: ErrorPageTitleProps) {
  const { fill, title } = useContext(ErrorPageContext);
  const composed = useMemo(() => mergeRefs(title, ref), [title, ref]);
  return (
    <Heading
      level={level}
      size={fill === "screen" ? "6" : "5"}
      align="center"
      {...(Platform.OS === "web" ? { tabIndex: -1 } : null)}
      {...props}
      ref={composed}
      style={[styles.words, Platform.OS === "web" ? unringed : null, style]}
    />
  );
}

export type ErrorPageDescriptionProps = TextProps;
export function ErrorPageDescription({ style, ...props }: ErrorPageDescriptionProps) {
  return <Text tone="muted" align="center" {...props} style={[styles.words, style]} />;
}

export interface ErrorPageActionsProps extends Omit<ViewProps, "ref"> {
  ref?: Ref<ViewRef>;
}
/** One solid button that gets the person moving again, and at most one quieter one. On a phone they stand one above the other. */
export function ErrorPageActions({ style, ...props }: ErrorPageActionsProps) {
  const theme = useTheme();
  const { size } = useWindowClass();
  return <View {...props} style={[{ gap: theme.space[3], paddingTop: theme.space[6] }, size === "compact" ? styles.stacked : styles.row, style]} />;
}

export interface ErrorPageDetailsProps extends Omit<ViewProps, "ref"> {
  /** The words on the control that opens it. */
  summary: string;
  defaultOpen?: boolean;
  ref?: Ref<ViewRef>;
}
/** Technical details, closed at first. */
export function ErrorPageDetails({ summary, defaultOpen = false, style, children, ...props }: ErrorPageDetailsProps) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const closed = useDirection() === "rtl" ? 180 : 0;
  const [open, setOpen] = useState(defaultOpen);
  const turn = useDerivedValue(() => springTo(open ? 90 : closed, "quick", reduced));
  const chevron = useAnimatedStyle(() => ({ transform: [{ rotate: `${turn.value}deg` }] }));
  return (
    <Collapsible {...props} open={open} onOpenChange={setOpen} style={[styles.details, style]}>
      <CollapsibleTrigger style={[styles.summary, { gap: theme.spacing.gapIconCompact, minHeight: theme.targetMin, paddingHorizontal: theme.space[3], borderRadius: theme.radius.button }]}>
        <Animated.View style={chevron}><Icon icon={IconChevronRight} size={ERROR_PAGE.chevron} color="muted" /></Animated.View>
        <Text size="2" tone="muted" style={styles.shrink}>{summary}</Text>
      </CollapsibleTrigger>
      <CollapsibleContent style={{ paddingTop: theme.space[2] }}>{children}</CollapsibleContent>
    </Collapsible>
  );
}

/* Focus lands on the title from code, so that it is read out. It is not a control, so it shows no ring. */
const unringed = { outlineStyle: "none" } as never;

const styles = StyleSheet.create({
  scroll: { flex: 1, alignSelf: "stretch" },
  scrolled: { flexGrow: 1 },
  page: { flexGrow: 1, alignSelf: "stretch", alignItems: "center" },
  share: { flexGrow: 1, flexShrink: 0, flexBasis: 0 },
  body: { width: "100%", alignItems: "center" },
  footer: { width: "100%", justifyContent: "flex-end" },
  footerContent: { width: "100%", alignItems: "center" },
  words: { maxWidth: ERROR_PAGE.textWidth },
  row: { flexDirection: "row", flexWrap: "wrap", alignItems: "center", justifyContent: "center" },
  stacked: { width: "100%", maxWidth: ERROR_PAGE.actionsWidth, alignItems: "stretch" },
  details: { width: "100%", maxWidth: ERROR_PAGE.detailsWidth },
  summary: { flexDirection: "row", alignItems: "center", justifyContent: "center", alignSelf: "center" },
  shrink: { flexShrink: 1 },
});
