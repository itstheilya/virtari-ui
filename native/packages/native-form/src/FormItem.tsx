import { createContext, useContext, useEffect, useId, useMemo, useState, type ReactNode, type Ref } from "react";
import { Text, View, type TextProps, type ViewProps } from "react-native";
import { FieldContext, readableText, useTheme, type FieldState } from "@virtari-packages/native-core";
import { FieldMessage, hasFieldContent, useTextStart, type FieldMessageProps } from "@virtari-packages/native-fieldset";
import { Label, LabelScope, type LabelProps } from "@virtari-packages/native-label";
import type { TextRef, ViewRef } from "@virtari-packages/native-utils";
import { FormItemContext, type FormItemContextValue } from "./context";
import { formTokens, type FormItemOrientation } from "./Form.tokens";
import { useFormField } from "./use-form-field";

const OrientationContext = createContext<FormItemOrientation>("vertical");

export interface FormItemProps extends Omit<ViewProps, "ref"> {
  /** `horizontal` puts the label and one compact control, such as a switch, in a row. */
  orientation?: FormItemOrientation;
  required?: boolean;
  disabled?: boolean;
  /** Spoken with the hint of a required control, in the app's language. */
  requiredLabel?: string;
  ref?: Ref<ViewRef>;
}

/** One field of a form: its label, control, description and message. */
export function FormItem({ orientation = "vertical", required = false, disabled = false, requiredLabel = "required", style, children, ref, ...props }: FormItemProps) {
  const id = useId();
  const [label, setLabel] = useState("");
  const [description, setDescription] = useState("");
  const [message, setMessage] = useState("");
  const value = useMemo<FormItemContextValue>(
    () => ({ id, required, disabled, requiredLabel, label, description, message, setLabel, setDescription, setMessage }),
    [id, required, disabled, requiredLabel, label, description, message],
  );
  return (
    <FormItemContext.Provider value={value}>
      <OrientationContext.Provider value={orientation}>
        <LabelScope>
          <View {...props} ref={ref} style={[orientation === "horizontal" ? { flexDirection: "row", alignItems: "center", flexWrap: "wrap" } : null, style]}>{children}</View>
        </LabelScope>
      </OrientationContext.Provider>
    </FormItemContext.Provider>
  );
}

function useItem() {
  const item = useContext(FormItemContext);
  if (!item) throw new Error("Form parts must be used within <FormItem>.");
  return item;
}

/** Tells the item what a part says, so the control can speak it. */
function useWords(set: (words: string) => void, words: string) {
  useEffect(() => {
    set(words);
    return () => set("");
  }, [set, words]);
}

export type FormLabelProps = LabelProps;

export function FormLabel({ style, children, ...props }: FormLabelProps) {
  const theme = useTheme();
  const tokens = formTokens(theme);
  const item = useItem();
  const row = useContext(OrientationContext) === "horizontal";
  const { error, formLabelId } = useFormField();
  useWords(item.setLabel, readableText(children));
  return (
    <Label
      nativeID={formLabelId}
      required={item.required}
      disabled={item.disabled}
      invalid={Boolean(error)}
      {...props}
      style={[row ? { flex: 1, marginEnd: tokens.rowGap } : { marginBottom: tokens.itemGap }, style]}
    >
      {children}
    </Label>
  );
}

export interface FormControlProps { children?: ReactNode }

/** Gives the control inside its name, hint and state. The control reads them itself, so any Virtari control works. */
export function FormControl({ children }: FormControlProps) {
  const item = useItem();
  const { error, formLabelId } = useFormField();
  const failure = error?.message ?? item.message;
  const hint = [failure, item.description, item.required ? item.requiredLabel : ""].filter(Boolean).join(" ");
  const field = useMemo<FieldState>(() => ({
    labelId: item.label ? formLabelId : undefined,
    label: item.label || undefined,
    description: hint || undefined,
    invalid: Boolean(error),
    required: item.required,
    disabled: item.disabled,
  }), [item.label, item.required, item.disabled, formLabelId, hint, error]);
  return <FieldContext.Provider value={field}>{children}</FieldContext.Provider>;
}

export interface FormDescriptionProps extends Omit<TextProps, "ref"> {
  ref?: Ref<TextRef>;
}

export function FormDescription({ style, children, ref, ...props }: FormDescriptionProps) {
  const theme = useTheme();
  const tokens = formTokens(theme);
  const item = useItem();
  const row = useContext(OrientationContext) === "horizontal";
  const textAlign = useTextStart();
  useWords(item.setDescription, readableText(children));
  return (
    <Text {...props} ref={ref} style={[tokens.description.type, { color: tokens.description.color, marginTop: tokens.itemGap, textAlign }, row ? { width: "100%" } : null, style]}>
      {children}
    </Text>
  );
}

export interface FormMessageProps extends Omit<FieldMessageProps, "children"> {
  /** Shown in place of the form's own error. Without either, nothing is drawn. */
  children?: ReactNode;
}

/** The field's error. It opens when there is one, and is announced politely. */
export function FormMessage({ children, style, ...props }: FormMessageProps) {
  const item = useItem();
  const row = useContext(OrientationContext) === "horizontal";
  const { error } = useFormField();
  const body = hasFieldContent(children) ? children : error?.message ? String(error.message) : null;
  useWords(item.setMessage, hasFieldContent(children) ? readableText(children) : "");
  return <FieldMessage {...props} style={[row ? { width: "100%" } : null, style]}>{body}</FieldMessage>;
}
