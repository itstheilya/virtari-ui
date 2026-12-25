import { useState, type ReactNode, type Ref } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Field, type FieldProps } from "@virtari-packages/native-fieldset";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { defaultCounterFormatter, trackedText } from "./InputAction";
import { PasswordInput, type PasswordInputProps } from "./PasswordInput";

type FieldPart = Pick<FieldProps,
  "label" | "description" | "error" | "requiredLabel" | "metaLayout" | "descriptionAlign" | "errorAlign" | "counterAlign" | "labelProps" | "labelPlacement">;

export interface PasswordInputFieldProps extends FieldPart, Omit<PasswordInputProps, "style" | "ref"> {
  counter?: ReactNode;
  showCounter?: boolean;
  counterFormatter?: (current: number, maxLength?: number) => ReactNode;
  /** Lays out the whole field. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

/** A password input with its label, helper text, error and counter wired up. The ref is the input. */
export function PasswordInputField({
  label, description, error, requiredLabel, metaLayout, descriptionAlign, errorAlign, counterAlign, labelProps, labelPlacement,
  counter, showCounter = false, counterFormatter = defaultCounterFormatter, invalid, required, disabled, readOnly, style,
  value, defaultValue, onChangeText, maxLength, ref, ...props
}: PasswordInputFieldProps) {
  const [own, setOwn] = useState(defaultValue ?? "");
  const { text, change } = trackedText(value, own, setOwn, onChangeText);
  return (
    <Field
      style={style}
      label={label}
      labelProps={labelProps}
      labelPlacement={labelPlacement}
      description={description}
      error={error}
      counter={counter ?? (showCounter ? counterFormatter(text.length, maxLength) : undefined)}
      invalid={invalid}
      required={required}
      disabled={disabled}
      readOnly={readOnly}
      requiredLabel={requiredLabel}
      metaLayout={metaLayout}
      descriptionAlign={descriptionAlign}
      errorAlign={errorAlign}
      counterAlign={counterAlign}
    >
      <PasswordInput {...props} ref={ref} value={value} defaultValue={defaultValue} onChangeText={change} maxLength={maxLength} />
    </Field>
  );
}
