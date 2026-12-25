import { useRef, useState, type Ref } from "react";
import { AccessibilityInfo, Platform, Pressable as RNPressable, StyleSheet, TextInput, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";
import Animated, { LinearTransition, ReduceMotion } from "react-native-reanimated";
import { useDirection, useFieldControl, useReducedMotion, useGlassTheme } from "@virtari-packages/native-core";
import { useFieldTarget } from "@virtari-packages/native-fieldset";
import { FieldFrame, useFieldGlass } from "@virtari-packages/native-primitives";
import { SPRINGS, composeHandlers, mergeRefs, useControllableState, type TextInputRef } from "@virtari-packages/native-utils";
import { Tag } from "./Tag";
import { TAG_FIELD_MIN, TAG_FIELD_REST, TAG_INPUT_SIZES, editSize, type TagInputSize } from "./TagInput.tokens";
import { useShake } from "./useShake";

/** Why a tag was refused. */
export type TagRejection = "duplicate" | "limit" | "invalid";

export interface TagInputLabels {
  /** Name of a tag's remove button. */
  remove: (tag: string) => string;
  /** The rest are spoken when something happened. */
  added: (tag: string) => string;
  removed: (tag: string) => string;
  /** `message` is what `validate` returned. */
  rejected: (tag: string, reason: TagRejection, message?: string) => string;
}

const LABELS: TagInputLabels = {
  remove: (tag) => `Remove ${tag}`,
  added: (tag) => `${tag} added`,
  removed: (tag) => `${tag} removed`,
  rejected: (tag, reason, message) => message ?? (reason === "duplicate" ? `${tag} is already added` : reason === "limit" ? "No more tags can be added" : `${tag} is not valid`),
};

export interface TagInputProps extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "multiline" | "style" | "ref"> {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  maxTags?: number;
  allowDuplicates?: boolean;
  /** Return true to accept, or a message that says what is wrong. */
  validate?: (tag: string) => boolean | string;
  /** Runs when a tag is refused. Show `message` as the field's error. */
  onInvalidTag?: (tag: string, reason: TagRejection, message?: string) => void;
  /** Characters that finish a tag, besides the return key. */
  delimiters?: string[];
  /** Turns leftover text into a tag when the field is left. */
  addOnBlur?: boolean;
  size?: TagInputSize;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  labels?: Partial<TagInputLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

const NONE: string[] = [];
const COMMAS = [",", "،"];
const reflow = LinearTransition.springify().mass(1).stiffness(SPRINGS.slide.stiffness!).damping(SPRINGS.slide.damping!).reduceMotion(ReduceMotion.Never);

export function TagInput({
  value: controlledValue, defaultValue = NONE, onChange, maxTags, allowDuplicates = false, validate, onInvalidTag, delimiters = COMMAS, addOnBlur = true,
  size = "md", invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, labels, placeholder,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onFocus, onBlur, onKeyPress, onSubmitEditing, style, ref, ...props
}: TagInputProps) {
  const rtl = useDirection() === "rtl";
  const reduced = useReducedMotion();
  const { invalid, required, disabled, readOnly, accessibilityProps } = useFieldControl({
    invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, accessibilityLabel, accessibilityLabelledBy: accessibilityLabelledBy as string | string[] | undefined, accessibilityHint,
  });
  const theme = useGlassTheme(useFieldGlass(disabled));
  const words = { ...LABELS, ...labels };
  const [tags, setTags] = useControllableState({ value: controlledValue, defaultValue, onChange });
  const [draft, setDraft] = useState("");
  const [focused, setFocused] = useState(false);
  const [pulse, setPulse] = useState({ tag: "", count: 0 });
  const input = useRef<TextInputRef>(null);
  const form = useFieldTarget(input, { invalid, disabled, readOnly });
  const shake = useShake(invalid);
  const locked = disabled || readOnly;

  // Keyed by text and occurrence, so removing one tag never remounts the others.
  const seen = new Map<string, number>();
  const keys = tags.map((tag) => {
    const nth = seen.get(tag) ?? 0;
    seen.set(tag, nth + 1);
    return `${tag}-${nth}`;
  });
  const initial = useRef(new Set(keys));

  const say = (words: string) => AccessibilityInfo.announceForAccessibility(words);
  /** Adds what it can and returns the text that was refused, which stays in the field. */
  const add = (parts: string[]): string => {
    const next = [...tags];
    let refused = "";
    for (const part of parts) {
      const tag = part.trim();
      if (!tag) continue;
      const verdict = validate?.(tag) ?? true;
      const reason: TagRejection | null = !allowDuplicates && next.includes(tag) ? "duplicate"
        : maxTags !== undefined && next.length >= maxTags ? "limit"
        : verdict !== true ? "invalid" : null;
      if (!reason) { next.push(tag); continue; }
      refused ||= tag;
      const message = reason === "invalid" && typeof verdict === "string" ? verdict : undefined;
      onInvalidTag?.(tag, reason, message);
      say(words.rejected(tag, reason, message));
      if (reason === "duplicate") setPulse((last) => ({ tag, count: last.count + 1 }));
      else shake.shake();
    }
    if (next.length > tags.length) {
      setTags(next);
      if (!refused) say(words.added(next.slice(tags.length).join(", ")));
    }
    return refused;
  };
  const remove = (index: number) => {
    if (locked) return;
    initial.current.delete(keys[index]!);
    setTags(tags.filter((_, at) => at !== index));
    say(words.removed(tags[index]!));
  };

  const type = (text: string) => {
    if (locked) return;
    const marks = [...delimiters, "\n"].filter(Boolean);
    if (!marks.some((mark) => text.includes(mark))) { setDraft(text); return; }
    const parts = marks.reduce((list, mark) => list.flatMap((part) => part.split(mark)), [text]);
    // What follows the last delimiter is still being typed, unless a whole list was pasted.
    const rest = text.length - draft.length > 1 ? "" : parts.pop()!;
    setDraft(add(parts) || rest.trimStart());
  };

  const metrics = TAG_INPUT_SIZES[size];
  const height = theme.size[metrics.control] - 2 * (metrics.pad + 1);
  const { lineHeight: _, ...font } = theme.type(editSize(theme, metrics.text));
  const gap = theme.space[metrics.gap];

  return (
    <Animated.View style={[shake.style, style]}>
      <FieldFrame
        size={metrics.control}
        focused={focused}
        disabled={disabled}
        readOnly={readOnly}
        status={invalid ? "error" : undefined}
        style={{ flexWrap: "wrap", gap, padding: metrics.pad, paddingHorizontal: metrics.pad }}
      >
        <RNPressable accessible={false} focusable={false} tabIndex={-1} aria-hidden disabled={locked} style={[StyleSheet.absoluteFill, webText]} onPress={() => input.current?.focus()} />
        {tags.map((tag, index) => (
          <Tag
            key={keys[index]}
            tag={tag}
            metrics={metrics}
            height={height}
            arriving={!initial.current.has(keys[index]!)}
            pulse={pulse.tag === tag ? pulse.count : 0}
            disabled={disabled}
            removeLabel={words.remove(tag)}
            onRemove={locked ? undefined : () => remove(index)}
          />
        ))}
        {readOnly && tags.length ? null : (
          <Animated.View layout={reduced ? undefined : reflow} style={{ flexGrow: 1, flexBasis: focused || draft || !tags.length ? TAG_FIELD_MIN : TAG_FIELD_REST, minHeight: height }}>
            <TextInput
              autoComplete="off"
              autoCorrect={false}
              returnKeyType="done"
              keyboardAppearance={theme.isDark ? "dark" : "light"}
              placeholderTextColor={disabled ? theme.color.textDisabled : theme.color.textPlaceholder}
              selectionColor={theme.color.ring}
              cursorColor={theme.color.ring}
              {...props}
              {...accessibilityProps}
              {...(Platform.OS === "web" ? { "aria-invalid": invalid || undefined, "aria-description": accessibilityProps.accessibilityHint, "aria-required": (required && !tags.length) || undefined, blurOnSubmit: false } : null)}
              accessibilityState={{ disabled }}
              accessibilityValue={tags.length ? { text: [draft, ...tags].filter(Boolean).join(", ") } : undefined}
              ref={mergeRefs(input, ref)}
              editable={!locked}
              placeholder={tags.length ? undefined : placeholder}
              value={draft}
              onChangeText={type}
              // Return adds a tag and keeps the keyboard. On an empty field it closes the keyboard.
              submitBehavior={draft.trim() ? "submit" : "blurAndSubmit"}
              onSubmitEditing={(event) => {
                onSubmitEditing?.(event);
                if (draft.trim()) setDraft(add([draft]));
                else if (form.inForm) form.advance();
              }}
              onKeyPress={composeHandlers(onKeyPress, (event) => {
                if (event.nativeEvent.key === "Backspace" && draft === "" && tags.length) remove(tags.length - 1);
              })}
              onFocus={composeHandlers(onFocus, () => setFocused(true))}
              onBlur={composeHandlers(onBlur, () => {
                setFocused(false);
                if (addOnBlur && draft.trim() && !locked) setDraft(add([draft]));
              })}
              style={[font, styles.input, webInput, { color: disabled ? theme.color.textDisabled : theme.color.text, textAlign: rtl ? "right" : "left", paddingHorizontal: theme.space[1.5] }]}
            />
          </Animated.View>
        )}
      </FieldFrame>
    </Animated.View>
  );
}

const webInput = (Platform.OS === "web" ? { outlineStyle: "none" } : null) as unknown as TextStyle | null;
const webText = (Platform.OS === "web" ? { cursor: "text" } : null) as unknown as ViewStyle | null;
const styles = StyleSheet.create({ input: { flex: 1, minWidth: 0, width: "100%", paddingVertical: 0 } });
