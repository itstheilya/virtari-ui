import { useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo, StyleSheet, View, type GestureResponderEvent } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue } from "react-native-reanimated";
import * as Clipboard from "expo-clipboard";
import IconAlertCircle from "@tabler/icons-react-native/IconAlertCircle";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconCopy from "@tabler/icons-react-native/IconCopy";
import { BaseText, ContentStyleContext, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable, type PressableProps } from "@virtari-packages/native-primitives";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { COPY_SIZES, copyPaint, type CopyButtonSize, type CopyButtonVariant, type CopyStatus } from "./CopyButton.tokens";

export interface CopyButtonProps extends Omit<PressableProps, "children" | "scale" | "light" | "radius" | "ring" | "asChild"> {
  /** What goes to the clipboard. */
  text: string;
  /** How long the result stays, in milliseconds. */
  feedbackMs?: number;
  variant?: CopyButtonVariant;
  size?: CopyButtonSize;
  /** Words beside the icon. */
  label?: string;
  /** Replaces the label after a copy, and is announced. */
  copiedLabel?: string;
  /** Name of the button when it has no visible label. */
  copyLabel?: string;
  /** Announced when copying fails. */
  errorLabel?: string;
  onCopied?: () => void;
  onCopyError?: (error: unknown) => void;
}

export function CopyButton({
  text, feedbackMs = 2000, variant = "ghost", size = "sm", label, copiedLabel = "Copied", copyLabel = "Copy to clipboard", errorLabel = "Could not copy",
  onCopied, onCopyError, onPress, disabled, accessibilityLabel, style, ...props
}: CopyButtonProps) {
  const theme = useTheme();
  const [status, setStatus] = useState<CopyStatus>("idle");
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const request = useRef(0);
  useEffect(() => {
    setStatus("idle");
    return () => { request.current++; clearTimeout(timer.current); };
  }, [text]);

  const copy = async (event: GestureResponderEvent) => {
    onPress?.(event);
    if (event?.defaultPrevented) return;
    clearTimeout(timer.current);
    const current = ++request.current;
    let failure: unknown = null;
    try {
      if (!(await Clipboard.setStringAsync(text))) failure = new Error("The clipboard refused the text.");
    } catch (error) {
      failure = error ?? new Error("The clipboard refused the text.");
    }
    if (current !== request.current) return;
    setStatus(failure ? "error" : "copied");
    // The name of the button stays the same, so the result is spoken once and on its own.
    AccessibilityInfo.announceForAccessibility(failure ? errorLabel : copiedLabel);
    timer.current = setTimeout(() => setStatus("idle"), Math.max(0, feedbackMs));
    if (failure) onCopyError?.(failure);
    else onCopied?.();
  };

  const metrics = COPY_SIZES[size];
  return (
    <Pressable
      accessibilityRole="button"
      {...props}
      accessibilityLabel={accessibilityLabel ?? label ?? copyLabel}
      disabled={disabled}
      onPress={copy}
      scale={label ? "control" : "icon"}
      light={theme.color.text}
      radius={theme.radius.copyButton}
      style={(state) => {
        const paint = copyPaint(theme, variant, status, state.pressed || state.hovered);
        return [
          styles.root,
          { padding: theme.space[metrics.padding], borderColor: paint.border, backgroundColor: paint.background },
          disabled ? { opacity: theme.opacity.disabled } : null,
          typeof style === "function" ? style(state) : style,
        ];
      }}
    >
      {(state) => (
        <Content color={copyPaint(theme, variant, status, state.pressed || state.hovered).ink} size={size}>
          <View style={[styles.row, { gap: theme.space[1.5] }]}>
            <View style={{ width: metrics.icon, height: metrics.icon }}>
              <Swap shown={status === "idle"}><Icon icon={IconCopy} /></Swap>
              <Swap shown={status === "copied"}><Icon icon={IconCheck} stroke={2} /></Swap>
              <Swap shown={status === "error"}><Icon icon={IconAlertCircle} stroke={2} /></Swap>
            </View>
            {label ? <BaseText style={styles.label}>{status === "copied" ? copiedLabel : status === "error" ? errorLabel : label}</BaseText> : null}
          </View>
          {/* Both words hold the width, so the button does not jump between them. */}
          {label ? [label, copiedLabel].map((words, index) => (
            <View key={index} aria-hidden importantForAccessibility="no-hide-descendants" style={[styles.ghost, { paddingStart: metrics.icon + theme.space[1.5] }]}><BaseText numberOfLines={1}>{words}</BaseText></View>
          )) : null}
        </Content>
      )}
    </Pressable>
  );
}

function Content({ color, size, children }: { color: string; size: CopyButtonSize; children: ReactNode }) {
  const theme = useTheme();
  const value = useMemo(() => ({ color, iconSize: COPY_SIZES[size].icon, ownsIcons: true, text: theme.type(COPY_SIZES[size].text, "medium") }), [color, size, theme]);
  return <ContentStyleContext.Provider value={value}>{children}</ContentStyleContext.Provider>;
}

/** One of the icons in the same spot. The one that leaves shrinks as the next one lands. */
function Swap({ shown, children }: { shown: boolean; children: ReactNode }) {
  const reduced = useReducedMotion();
  const scale = useDerivedValue(() => springTo(shown ? 1 : 0.25, shown ? "press" : "quick", reduced));
  const opacity = useDerivedValue(() => fadeTo(shown ? 1 : 0, shown ? "normal" : "fast", "swift", reduced));
  const moving = useAnimatedStyle(() => ({ opacity: opacity.value, transform: [{ scale: reduced ? 1 : scale.value }] }));
  return <Animated.View style={[StyleSheet.absoluteFill, moving]}>{children}</Animated.View>;
}

const styles = StyleSheet.create({
  root: { alignItems: "center", justifyContent: "center", borderWidth: 1, maxWidth: "100%" },
  row: { flexDirection: "row", alignItems: "center", maxWidth: "100%" },
  label: { flexShrink: 1 },
  ghost: { height: 0, overflow: "hidden", opacity: 0 },
});
