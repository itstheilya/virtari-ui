import { useEffect, useLayoutEffect, useMemo, useRef, type ReactNode, type Ref } from "react";
import { I18nManager, Platform, TextInput, View, type StyleProp, type TextInputProps, type TextStyle, type ViewStyle } from "react-native";
import { ContentStyleContext, controlText, useContentStyle, useDirection, useFieldControl, useTheme, type FieldControlProps } from "@virtari-packages/native-core";
import { useFieldTarget } from "@virtari-packages/native-fieldset";
import { composeHandlers, mergeRefs, withAlpha, type TextInputRef, type ViewRef } from "@virtari-packages/native-utils";
import { ADDON_WASH, INPUT_SIZES, INPUT_TYPES, inputFontSize, textStart, type InputSize, type InputType } from "./Input.tokens";
import { InputShell, ShellSlot, iconSlot, useShell, type InputShellProps } from "./InputShell";

/* Chromium draws an `auto` outline whatever its width, so the style goes too. The frame carries the focus ring. */
// Positioned, because a browser paints an input that is not under the glass of its field.
const WEB_NO_OUTLINE = { outlineStyle: "none", outlineWidth: 0, position: "relative" } as unknown as TextStyle;

export interface InputProps extends Omit<TextInputProps, "style" | "ref" | "editable" | "multiline" | "readOnly">, Pick<FieldControlProps, "invalid" | "required" | "disabled" | "readOnly"> {
  /** `md` is 44 points on touch. */
  size?: InputSize;
  /** Sets the keyboard, capitalisation, correction and autofill for a kind of value. Props given by hand win. */
  type?: InputType;
  /** Lays out the frame. Inside an `InputWrapper` or `InputGroup` it lays out the input's own box. */
  style?: StyleProp<ViewStyle>;
  /** Styles the text. */
  inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<TextInputRef>;
}

/**
 * A single-line text field. Alone it draws its own frame; inside an `InputWrapper`
 * or `InputGroup` it is the editable part of theirs.
 */
export function Input({ style, ...props }: InputProps) {
  const shell = useShell();
  if (shell) return <TextControl {...props} style={style} />;
  return <InputShell style={style} size={props.size}><TextControl {...props} /></InputShell>;
}

/** The editable part alone, for building another text control on `InputShell`. It needs a shell around it to be seen. */
export function TextControl({
  size = "md", type = "text", multiline = false, invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
  style, inputStyle, onFocus, onBlur, onSubmitEditing, returnKeyType, enterKeyHint, submitBehavior, ref, ...props
}: InputProps & { multiline?: boolean }) {
  const theme = useTheme();
  const direction = useDirection();
  const shell = useShell();
  const input = useRef<TextInputRef>(null);
  const { invalid, required, disabled, readOnly, accessibilityProps } = useFieldControl({
    accessibilityLabel: props.accessibilityLabel ?? props["aria-label"],
    accessibilityLabelledBy: props.accessibilityLabelledBy ?? props["aria-labelledby"],
    accessibilityHint: props.accessibilityHint,
    invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
  });
  const form = useFieldTarget(input, { invalid, disabled, readOnly });

  useLayoutEffect(() => { shell?.sync({ size, invalid, disabled, readOnly }); }, [shell, size, invalid, disabled, readOnly]);
  useEffect(() => {
    shell?.setFocus(() => input.current?.focus());
    return () => shell?.setFocus(null);
  }, [shell]);

  const metrics = INPUT_SIZES[size];
  const lines = theme.type(inputFontSize(theme, size));
  // A single line centres itself; a line height would push it off centre on iOS.
  const { lineHeight: _, ...single } = lines;
  // Return adds a line in a textarea, so it is a stop on the way but never moves on or submits.
  const steps = form.inForm && !multiline;
  const keys = steps && returnKeyType === undefined && enterKeyHint === undefined && INPUT_TYPES[type].enterKeyHint === undefined
    ? { enterKeyHint: form.last ? "done" as const : "next" as const }
    // Only what was given: an undefined here would take the type's own return key away.
    : { ...(returnKeyType === undefined ? null : { returnKeyType }), ...(enterKeyHint === undefined ? null : { enterKeyHint }) };
  // The web has no hint, and no state for these two.
  const web = Platform.OS === "web"
    ? { "aria-invalid": invalid || undefined, "aria-required": required || undefined, "aria-description": accessibilityProps.accessibilityHint }
    : null;

  return (
    <TextInput
      placeholderTextColor={disabled ? theme.color.textDisabled : theme.color.textPlaceholder}
      selectionColor={theme.color.ring}
      cursorColor={theme.color.ring}
      keyboardAppearance={theme.isDark ? "dark" : "light"}
      {...INPUT_TYPES[type]}
      {...props}
      {...keys}
      {...accessibilityProps}
      {...web}
      ref={mergeRefs(input, ref)}
      multiline={multiline}
      editable={!disabled}
      readOnly={readOnly}
      accessibilityState={{ ...props.accessibilityState, disabled }}
      // Moving on keeps the keyboard up; only the last field lets it go.
      submitBehavior={submitBehavior ?? (steps && !form.last ? "submit" : undefined)}
      // Not composed: the web has already prevented the key's default by the time this runs.
      onSubmitEditing={(event) => {
        onSubmitEditing?.(event);
        if (steps) form.advance();
      }}
      onFocus={composeHandlers(onFocus, () => shell?.setFocused(true))}
      onBlur={composeHandlers(onBlur, () => shell?.setFocused(false))}
      style={[
        multiline ? [lines, { textAlignVertical: "top" as const }] : single,
        {
          flex: 1, minWidth: 0, alignSelf: "stretch", paddingVertical: 0, paddingHorizontal: theme.space[metrics.inset],
          color: disabled ? theme.color.textDisabled : theme.color.text,
          textAlign: textStart(direction, I18nManager.isRTL, Platform.OS),
        },
        Platform.OS === "web" ? WEB_NO_OUTLINE : null,
        style as StyleProp<TextStyle>,
        inputStyle,
      ]}
    />
  );
}

export type InputWrapperProps = InputShellProps;
/** A frame for an input with icons beside it: `<InputWrapper><InputIcon>…</InputIcon><Input /></InputWrapper>`. */
export function InputWrapper(props: InputWrapperProps) {
  return <InputShell {...props} />;
}

export type InputGroupProps = InputShellProps;
/** A frame for an input with text welded to its ends: `<InputGroup><InputAddon>https://</InputAddon><Input /></InputGroup>`. */
export function InputGroup(props: InputGroupProps) {
  return <InputShell {...props} />;
}

export interface InputIconProps {
  /** The edge it sits on. Without it, the first child is at the start and any other at the end. */
  side?: "start" | "end";
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** A decorative icon inside the frame. It is hidden from screen readers; an action needs a button of its own. */
export const InputIcon = iconSlot(function InputIcon({ side = "start", style, children, ref }: InputIconProps) {
  const theme = useTheme();
  const metrics = INPUT_SIZES[useShell()?.state.size ?? "md"];
  const content = useContentStyle();
  const icon = useMemo(() => ({ ...content, ownsIcons: true }), [content]);
  const inset = theme.space[metrics.inset];
  // The input keeps its own inset, so the icon pulls it in to leave only the icon gap between them.
  const pull = metrics.iconGap - inset;
  return (
    <View
      ref={ref}
      aria-hidden
      importantForAccessibility="no-hide-descendants"
      accessibilityElementsHidden
      pointerEvents="none"
      style={[{ alignSelf: "center" }, side === "start" ? { marginStart: inset, marginEnd: pull } : { marginEnd: inset, marginStart: pull }, style]}
    >
      <ContentStyleContext.Provider value={icon}>{children}</ContentStyleContext.Provider>
    </View>
  );
});

export type InputAddonSide = "start" | "end";
export interface InputAddonProps {
  side?: InputAddonSide;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}

/** Fixed text welded to one end of the field, such as a scheme, a unit or a currency. */
export function InputAddon({ side = "start", style, children, ref }: InputAddonProps) {
  const theme = useTheme();
  const shell = useShell();
  const metrics = INPUT_SIZES[shell?.state.size ?? "md"];
  const line = { borderColor: theme.surface.field.line, [side === "start" ? "borderEndWidth" : "borderStartWidth"]: 1 };
  return (
    <ShellSlot style={[{ paddingHorizontal: theme.space[metrics.inset], backgroundColor: withAlpha(theme.color.text, ADDON_WASH) }, line, style]}>
      <View ref={ref} style={{ flexDirection: "row", alignItems: "center", gap: metrics.iconGap }}>{controlText(children, { numberOfLines: 1 })}</View>
    </ShellSlot>
  );
}
