import { useEffect, useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, Platform, Text as RNText, View, type StyleProp, type TextStyle, type ViewProps, type ViewStyle } from "react-native";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconCopy from "@tabler/icons-react-native/IconCopy";
import IconX from "@tabler/icons-react-native/IconX";
import { ContentStyleContext, controlText, useTheme, type Theme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import type { ViewRef } from "@virtari-packages/native-utils";
import { COPIED_FOR, COPY_BUTTON, COPY_ICON, codeChrome, codeMetrics, tokenColor, type CodeBlockSize, type CodeBlockVariant } from "./Code.tokens";
import type { CodeToken } from "./tokenize";

/** iOS has no family called `monospace`; its system monospace face is `ui-monospace`. */
export function monoFamily(theme: Theme): string | undefined {
  const family = theme.type("sm", "normal", "normal", "mono").fontFamily;
  return family === "monospace" && Platform.OS === "ios" ? "ui-monospace" : family;
}

export function useCodeText(size: CodeBlockSize, variant: CodeBlockVariant) {
  const theme = useTheme();
  return useMemo(() => {
    const metrics = codeMetrics(theme, size, variant);
    const text: TextStyle = {
      fontFamily: monoFamily(theme),
      fontSize: metrics.fontSize,
      lineHeight: metrics.lineHeight,
      color: theme.color.text,
      textAlign: "left",
      writingDirection: "ltr",
    };
    return { metrics, text, chrome: codeChrome(theme, variant) };
  }, [theme, size, variant]);
}

/** One line of source as colored spans. An empty line keeps its height. */
export function CodeSpans({ tokens }: { tokens: CodeToken[] }) {
  const theme = useTheme();
  if (!tokens.length) return " ";
  return tokens.map((token, index) => (
    token.role
      ? <RNText key={index} style={[{ color: tokenColor(theme, token.role) }, token.role === "strong" || token.role === "heading" ? { fontWeight: theme.fontWeight.semibold } : null, token.role === "emphasis" ? ITALIC : null]}>{token.text}</RNText>
      : token.text
  ));
}
const ITALIC: TextStyle = { fontStyle: "italic" };

export interface CopyLabels {
  copyLabel?: string;
  copiedLabel?: string;
  copyErrorLabel?: string;
}

function CopyAction({ text, onCopy, copyLabel = "Copy code", copiedLabel = "Copied", copyErrorLabel = "Could not copy" }: CopyLabels & { text: string; onCopy: (text: string) => void | Promise<void> }) {
  const theme = useTheme();
  const [status, setStatus] = useState<"idle" | "copied" | "error">("idle");
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  useEffect(() => () => { if (timer.current) clearTimeout(timer.current); }, []);

  const settle = (next: "copied" | "error") => {
    setStatus(next);
    AccessibilityInfo.announceForAccessibility(next === "copied" ? copiedLabel : copyErrorLabel);
    if (timer.current) clearTimeout(timer.current);
    timer.current = setTimeout(() => setStatus("idle"), COPIED_FOR);
  };
  const press = () => {
    try {
      const result = onCopy(text);
      if (result && typeof result.then === "function") result.then(() => settle("copied"), () => settle("error"));
      else settle("copied");
    } catch {
      settle("error");
    }
  };
  const ink = status === "copied" ? theme.color.successText : status === "error" ? theme.color.dangerText : theme.color.textMuted;
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={status === "copied" ? copiedLabel : status === "error" ? copyErrorLabel : copyLabel}
      onPress={press}
      scale="icon"
      light={ink}
      radius={theme.radius.copyButton}
      style={({ pressed, hovered }) => ({
        width: COPY_BUTTON, height: COPY_BUTTON, alignItems: "center", justifyContent: "center",
        backgroundColor: pressed || hovered ? theme.color.surfaceHover : "transparent",
      })}
    >
      <ContentStyleContext.Provider value={{ color: ink, iconSize: COPY_ICON }}>
        <Icon icon={status === "copied" ? IconCheck : status === "error" ? IconX : IconCopy} />
      </ContentStyleContext.Provider>
    </Pressable>
  );
}

export interface CodeFrameProps extends Omit<ViewProps, "children" | "ref" | "style">, CopyLabels {
  /** Shown in the header. */
  filename?: string;
  filenameIcon?: ReactNode;
  /** `card` has a border and corners, `minimal` has no chrome, `embedded` sits flush in another surface. */
  variant?: CodeBlockVariant;
  size?: CodeBlockSize;
  /** Set false to hide the copy button even when `onCopy` is given. */
  copyable?: boolean;
  /** Receives the source when the copy button is pressed. The button only appears when this is set. Return a promise to report failure. */
  onCopy?: (code: string) => void | Promise<void>;
  /** Shown under the code. */
  caption?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}

/** Header, body and caption shared by the block and the editor. */
export function CodeFrame({
  source, language, filename, filenameIcon, variant = "card", size = "md", copyable = true, onCopy,
  copyLabel, copiedLabel, copyErrorLabel, caption, focused = false, style, children, ref, ...props
}: CodeFrameProps & { source: string; language?: string; focused?: boolean; children: ReactNode }) {
  const theme = useTheme();
  const { metrics, chrome } = useCodeText(size, variant);
  const copy = copyable && onCopy;
  const title = filename ?? (language && !/^(plaintext|text|txt)$/.test(language) ? language : undefined);
  const header = Boolean(title) || Boolean(copy);
  const quiet = useMemo(() => ({ color: theme.color.textMuted, iconSize: COPY_ICON }), [theme]);

  return (
    <View
      {...props}
      ref={ref}
      style={[
        { backgroundColor: chrome.background, borderRadius: chrome.radius, borderWidth: chrome.borderWidth, borderColor: chrome.border, overflow: "hidden" },
        focused ? { outlineStyle: "solid", outlineWidth: theme.focusRing.width, outlineOffset: theme.focusRing.offset, outlineColor: theme.color.ring } : null,
        style,
      ]}
    >
      {header ? (
        <View style={{
          flexDirection: "row", alignItems: "center", justifyContent: "space-between", gap: theme.spacing.gapIcon,
          minHeight: COPY_BUTTON + metrics.headBlock, paddingStart: metrics.headInline, paddingEnd: variant === "minimal" ? 0 : theme.space[1],
          backgroundColor: chrome.header, borderBottomWidth: variant === "minimal" ? 0 : 1, borderBottomColor: chrome.divider,
        }}>
          <ContentStyleContext.Provider value={quiet}>
            <View style={{ flexDirection: "row", alignItems: "center", gap: theme.spacing.gapIcon, flexShrink: 1 }}>
              {filenameIcon}
              {title ? (
                <RNText numberOfLines={1} style={[theme.type("xs", "medium"), { fontFamily: monoFamily(theme), color: theme.color.textMuted, flexShrink: 1 }]}>{title}</RNText>
              ) : null}
            </View>
          </ContentStyleContext.Provider>
          {copy ? <CopyAction text={source} onCopy={onCopy} copyLabel={copyLabel} copiedLabel={copiedLabel} copyErrorLabel={copyErrorLabel} /> : null}
        </View>
      ) : null}
      {children}
      {caption ? (
        <View style={{ paddingHorizontal: metrics.headInline, paddingVertical: metrics.headBlock, borderTopWidth: variant === "minimal" ? 0 : 1, borderTopColor: chrome.divider }}>
          <ContentStyleContext.Provider value={{ color: theme.color.textMuted, text: theme.type("xs") }}>
            {controlText(caption)}
          </ContentStyleContext.Provider>
        </View>
      ) : null}
    </View>
  );
}
