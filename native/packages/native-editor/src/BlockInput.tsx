import { useRef, useState } from "react";
import { Platform, Text as RNText, TextInput, View, type TextStyle } from "react-native";
import { useTheme } from "@virtari-packages/native-core";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { markedText } from "./BlockText";
import type { EditorDecoration, EditorSelection, EditorText } from "@virtari-packages/native-editor-document";

const WEB = Platform.OS === "web";

/**
 * An invisible character that can open every block on Android, for a keyboard
 * that reports nothing for Backspace at the very start of an input: there the
 * guard is what Backspace deletes, and its going is the report. It never
 * reaches the document, and offsets are counted without it.
 */
export const GUARD = "\u2060";
export const stripGuards = (text: string) => (text.includes(GUARD) ? text.split(GUARD).join("") : text);

/* While a word is being composed, Android reports the Backspace that removed the block's first letter after the caret has already reached the start. */
const SAME_PRESS = 40;

export interface InputHandlers {
  register: (key: string, input: TextInputRef | null) => void;
  /** `caret` is where the caret is after the change, when the platform tells. */
  change: (key: string, text: string, caret?: number) => void;
  select: (key: string, selection: EditorSelection) => void;
  /** True when the key was used up, so the platform must not act on it as well. */
  key: (key: string, pressed: string, shift?: boolean, guard?: boolean) => boolean | undefined;
  /** The Next key of a table cell. */
  submit: (key: string) => void;
  focus: (key: string) => void;
  blur: (key: string) => void;
}

export interface BlockInputProps {
  unitKey: string;
  unit: EditorText;
  style: TextStyle;
  editable: boolean;
  placeholder?: string;
  accessibilityLabel?: string;
  /** A selection to put into the input once. */
  forced?: EditorSelection;
  /** Changes when the input must take the document's text again, after the editor refused or rewrote what was typed. */
  resync?: number;
  /** Opens the text with an invisible character whose deletion stands for Backspace at the start. */
  guard: boolean;
  /** A table cell: one paragraph, and Return goes to the next cell. */
  cell?: boolean;
  comments?: ReadonlySet<string>;
  decorations?: EditorDecoration[];
  on: InputHandlers;
}

/** One text input of the document, with its marks drawn. */
export function BlockInput({ unitKey, unit, style, editable, placeholder, accessibilityLabel, forced, resync = 0, guard: wanted, cell, comments, decorations, on }: BlockInputProps) {
  const theme = useTheme();
  const guard = wanted && !WEB;
  const lead = guard ? GUARD : "";
  const shift = lead.length;
  /** The caret went before the guard. It is put back after it, so Backspace always has the guard to delete. */
  const [nudge, setNudge] = useState<EditorSelection | undefined>(undefined);

  const caret = useRef({ at: 0, moved: 0 });

  const shared = {
    ref: (input: TextInputRef | null) => on.register(unitKey, input),
    testID: `editor-block-${unitKey}`,
    multiline: true,
    scrollEnabled: false,
    editable,
    placeholder: guard ? undefined : placeholder,
    placeholderTextColor: theme.color.textPlaceholder,
    selectionColor: theme.color.primarySolid,
    underlineColorAndroid: "transparent",
    textAlignVertical: "top" as const,
    accessibilityLabel: unit.text ? accessibilityLabel && cell ? accessibilityLabel : undefined : accessibilityLabel,
    ...(cell ? { submitBehavior: "submit" as const, returnKeyType: "next" as const, onSubmitEditing: () => on.submit(unitKey) } : null),
    onSelectionChange: (event: { nativeEvent: { selection: EditorSelection } }) => {
      const { start, end } = event.nativeEvent.selection;
      if (start !== caret.current.at) caret.current = { at: start, moved: Date.now() };
      if (shift && start < shift) setNudge({ start: shift, end: Math.max(shift, end) });
      else if (nudge) setNudge(undefined);
      on.select(unitKey, { start: Math.max(0, start - shift), end: Math.max(0, end - shift) });
    },
    onKeyPress: (event: { nativeEvent: { key: string; shiftKey?: boolean }; preventDefault?: () => void }) => {
      // With a guard, Backspace at the start is seen as the guard going, on every keyboard. Acting on the key as well would act twice.
      if (event.nativeEvent.key === "Backspace" && (guard || (Platform.OS === "android" && Date.now() - caret.current.moved < SAME_PRESS))) return;
      if (on.key(unitKey, event.nativeEvent.key, event.nativeEvent.shiftKey)) event.preventDefault?.();
    },
    onFocus: () => on.focus(unitKey),
    onBlur: () => on.blur(unitKey),
  };

  if (!WEB) {
    const selection = forced ? { start: forced.start + shift, end: forced.end + shift } : nudge;
    const change = (native: string) => {
      const text = stripGuards(native);
      if (guard && !native.startsWith(GUARD) && text === unit.text) on.key(unitKey, "Backspace", undefined, true);
      else on.change(unitKey, text);
    };
    return (
      <View style={FILL}>
        <TextInput {...shared} selection={selection} onChangeText={change} style={[style, INPUT]}>
          {/* The system takes the text of the document again only when what React draws has changed. A spacing of 0 looks the same and counts as a change. */}
          <RNText style={resync % 2 ? RESYNC : undefined}>{lead}{markedText(unit, theme, { comments, decorations, input: true, size: style.fontSize })}</RNText>
        </TextInput>
        {guard && placeholder && !unit.text ? <RNText aria-hidden pointerEvents="none" numberOfLines={1} style={[style, OVER, { color: theme.color.textPlaceholder }]}>{placeholder}</RNText> : null}
      </View>
    );
  }
  // The textarea lies under the styled text: it draws the caret and the selection, the text above draws the words.
  return (
    <View style={FILL}>
      <TextInput
        {...shared}
        value={unit.text}
        selection={forced}
        onChange={(event) => {
          const target = event.nativeEvent as unknown as { text: string; target?: { selectionStart?: number } };
          const caret = (event as unknown as { target?: { selectionStart?: number } }).target?.selectionStart ?? target.target?.selectionStart;
          on.change(unitKey, stripGuards(target.text), typeof caret === "number" ? caret : undefined);
        }}
        style={[style, INPUT, OVER, { color: "transparent", caretColor: theme.color.text, outlineWidth: 0, outlineStyle: "none" } as unknown as TextStyle]}
      />
      <RNText aria-hidden pointerEvents="none" style={style}>{markedText(unit, theme, { neutral: true, comments, decorations, size: style.fontSize })}{"\u200b"}</RNText>
    </View>
  );
}

const FILL = { flex: 1 } as const;
const RESYNC: TextStyle = { letterSpacing: 0 };
const INPUT: TextStyle = { padding: 0, margin: 0, borderWidth: 0, backgroundColor: "transparent", includeFontPadding: false };
const OVER: TextStyle = { position: "absolute", top: 0, left: 0, right: 0, bottom: 0 };
