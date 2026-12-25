import { useEffect, useMemo, useRef, useState, type Ref } from "react";
import { Platform, ScrollView, Text as RNText, TextInput, View, type TextInputProps, type TextStyle } from "react-native";
import { directionProps, useFieldControl, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { KEY_HEIGHT, KEY_WIDTH } from "./Code.tokens";
import { CodeFrame, CodeSpans, useCodeText, type CodeFrameProps } from "./CodeFrame";
import { tokenize, type CodeLanguage, type CodeToken } from "./tokenize";

export const DEFAULT_ACCESSORY_KEYS: readonly string[] = ["\t", "{", "}", "(", ")", "[", "]", "<", ">", "=", ";", ":", "\"", "'"];

export interface CodeEditorProps extends Omit<CodeFrameProps, "ref"> {
  value: string;
  onValueChange: (next: string) => void;
  /** Spoken name of the input. Defaults to the field's label, then the filename. */
  editorLabel?: string;
  language?: CodeLanguage;
  placeholder?: string;
  readOnly?: boolean;
  disabled?: boolean;
  autoFocus?: boolean;
  /** Line numbers. They need unwrapped lines, so `wrap` hides them. */
  showLineNumbers?: boolean;
  wrap?: boolean;
  /** Width of the indent the Tab key inserts. */
  tabSize?: number;
  /** The Tab key inserts spaces, not a tab character. */
  insertSpaces?: boolean;
  minLines?: number;
  maxLines?: number;
  /** Keys shown under the editor while it has focus, for characters that are deep in a phone keyboard. `"\t"` is the indent key. */
  accessoryKeys?: readonly string[] | false;
  /** Spoken name and face of the indent key. */
  tabKeyLabel?: string;
  onFocus?: TextInputProps["onFocus"];
  onBlur?: TextInputProps["onBlur"];
  onKeyPress?: TextInputProps["onKeyPress"];
  onSelectionChange?: TextInputProps["onSelectionChange"];
  /** The text input. */
  ref?: Ref<TextInputRef>;
}

const WEB = Platform.OS === "web";

function Highlight({ lines }: { lines: CodeToken[][] }) {
  return lines.map((tokens, index) => (
    <RNText key={index}>{index ? "\n" : ""}{tokens.length ? <CodeSpans tokens={tokens} /> : null}</RNText>
  ));
}

/** Editable source: a monospace text input with the same highlighting as `CodeBlock`. */
export function CodeEditor({
  value, onValueChange, editorLabel, language = "plaintext", placeholder, readOnly: ownReadOnly, disabled: ownDisabled, autoFocus = false,
  showLineNumbers = true, wrap = false, tabSize = 2, insertSpaces = true, minLines, maxLines,
  accessoryKeys = DEFAULT_ACCESSORY_KEYS, tabKeyLabel = "Tab", onFocus, onBlur, onKeyPress, onSelectionChange,
  variant = "card", size = "md", filename, ref, ...frame
}: CodeEditorProps) {
  const theme = useTheme();
  const { metrics, text, chrome } = useCodeText(size, variant);
  const field = useFieldControl({ accessibilityLabel: editorLabel, disabled: ownDisabled, readOnly: ownReadOnly });
  const locked = field.readOnly || field.disabled;
  const [focused, setFocused] = useState(false);
  const [forced, setForced] = useState<{ start: number; end: number } | undefined>();
  const selection = useRef({ start: value.length, end: value.length });
  const pending = useRef<number | null>(null);

  const lines = useMemo(() => tokenize(value, language), [value, language]);
  const longest = useMemo(() => value.split("\n").reduce((most, line) => Math.max(most, line.length), 0), [value]);
  const gutter = showLineNumbers && !wrap;
  const digits = Math.max(2, String(lines.length).length);
  const height = (count: number) => count * metrics.lineHeight + 2 * metrics.padBlock;
  // One spare character keeps the caret on screen at the end of the longest line.
  const width = wrap ? undefined : (longest + 1) * metrics.advance + 2 * metrics.padInline;

  useEffect(() => {
    if (pending.current === null) return;
    const caret = pending.current;
    pending.current = null;
    setForced({ start: caret, end: caret });
  }, [value]);

  const insert = (piece: string) => {
    const { start, end } = selection.current;
    pending.current = start + piece.length;
    selection.current = { start: pending.current, end: pending.current };
    onValueChange(value.slice(0, start) + piece + value.slice(end));
  };

  const box: TextStyle = { paddingVertical: metrics.padBlock, paddingHorizontal: metrics.padInline, paddingStart: gutter ? 0 : metrics.padInline };
  const input = (
    <TextInput
      ref={ref}
      multiline
      scrollEnabled={false}
      value={WEB ? value : undefined}
      onChangeText={onValueChange}
      onSelectionChange={(event) => {
        selection.current = event.nativeEvent.selection;
        if (forced) setForced(undefined);
        onSelectionChange?.(event);
      }}
      onKeyPress={onKeyPress}
      selection={forced}
      onFocus={(event) => { setFocused(true); onFocus?.(event); }}
      onBlur={(event) => { setFocused(false); onBlur?.(event); }}
      editable={!locked}
      autoFocus={autoFocus}
      placeholder={placeholder}
      placeholderTextColor={theme.color.textPlaceholder}
      autoCapitalize="none"
      autoCorrect={false}
      autoComplete="off"
      spellCheck={false}
      smartInsertDelete={false}
      keyboardType={Platform.OS === "ios" ? "ascii-capable" : "default"}
      textAlignVertical="top"
      selectionColor={theme.color.primarySolid}
      accessibilityLabel={field.accessibilityProps.accessibilityLabel ?? filename ?? "Code editor"}
      accessibilityHint={field.accessibilityProps.accessibilityHint}
      accessibilityState={{ disabled: field.disabled }}
      aria-invalid={field.invalid || undefined}
      aria-readonly={field.readOnly || undefined}
      style={[
        text, box,
        WEB
          ? { ...OVER, color: "transparent", caretColor: theme.color.primarySolid, outlineWidth: 0, ...(wrap ? null : NO_WRAP) } as TextStyle
          : { minWidth: width, includeFontPadding: false },
      ]}
    >
      {WEB || !value ? undefined : <Highlight lines={lines} />}
    </TextInput>
  );

  const area = (
    <View style={{ minWidth: width, minHeight: minLines ? height(minLines) : height(1), flexGrow: 1 }}>
      {WEB ? (
        // The textarea is transparent and sits exactly on this text, so the two must share every metric.
        <RNText aria-hidden style={[text, box, wrap ? null : NO_WRAP]}>
          <Highlight lines={lines} />{"\u200b"}
        </RNText>
      ) : null}
      {input}
    </View>
  );

  const body = (
    <View style={[ROW, field.disabled ? { opacity: theme.opacity.disabled } : null]} {...directionProps("ltr")}>
      {gutter ? (
        <View aria-hidden importantForAccessibility="no-hide-descendants" accessibilityElementsHidden style={{ paddingVertical: metrics.padBlock, paddingLeft: metrics.padInline, paddingRight: metrics.gutter }}>
          {lines.map((_, index) => (
            <RNText key={index} style={[text, { color: chrome.gutter, textAlign: "right", minWidth: digits * metrics.advance }]}>{index + 1}</RNText>
          ))}
        </View>
      ) : null}
      {wrap ? <View style={FILL}>{area}</View> : (
        <ScrollView horizontal nestedScrollEnabled style={FILL} contentContainerStyle={GROW} keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false}>{area}</ScrollView>
      )}
    </View>
  );

  const keys = accessoryKeys && focused && !locked ? accessoryKeys : null;
  return (
    <CodeFrame {...frame} source={value} language={language} filename={filename} variant={variant} size={size} focused={focused}>
      {maxLines ? (
        <ScrollView style={{ maxHeight: height(maxLines) }} nestedScrollEnabled keyboardShouldPersistTaps="always">{body}</ScrollView>
      ) : body}
      {keys ? (
        <View
          // A press must not take focus from the input, or the keyboard would close.
          {...(WEB ? { onMouseDown: (event: { preventDefault(): void }) => event.preventDefault() } : null)}
          {...directionProps("ltr")}
          style={{ direction: "ltr", borderTopWidth: 1, borderTopColor: chrome.divider === "transparent" ? theme.color.borderSubtle : chrome.divider, backgroundColor: chrome.header }}
        >
          <ScrollView horizontal nestedScrollEnabled keyboardShouldPersistTaps="always" showsHorizontalScrollIndicator={false} contentContainerStyle={{ padding: theme.space[1], gap: theme.space[1] }}>
            {keys.map((key) => {
              const tab = key === "\t";
              return (
                <Pressable
                  key={key}
                  accessibilityRole="button"
                  accessibilityLabel={tab ? tabKeyLabel : key}
                  focusable={false}
                  onPress={() => insert(tab ? (insertSpaces ? " ".repeat(tabSize) : "\t") : key)}
                  scale="icon"
                  radius={theme.radius.kbd}
                  hitSlop={theme.space[0.5]}
                  style={({ pressed, hovered }) => ({
                    minWidth: KEY_WIDTH, minHeight: KEY_HEIGHT, paddingHorizontal: theme.space[2], alignItems: "center", justifyContent: "center",
                    backgroundColor: pressed || hovered ? theme.color.surfaceActive : theme.color.surfaceHover,
                  })}
                >
                  <RNText style={[text, { color: theme.color.text }]}>{tab ? tabKeyLabel.toLowerCase() : key}</RNText>
                </Pressable>
              );
            })}
          </ScrollView>
        </View>
      ) : null}
    </CodeFrame>
  );
}

const ROW = { flexDirection: "row", direction: "ltr" } as const;
const FILL = { flex: 1 } as const;
const GROW = { flexGrow: 1 } as const;
const OVER = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0, backgroundColor: "transparent" } as const;
const NO_WRAP = { whiteSpace: "pre", overflow: "hidden" } as TextStyle;
