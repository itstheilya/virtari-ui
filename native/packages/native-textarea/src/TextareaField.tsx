import { useState, type ReactNode, type Ref } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import { Field, type FieldProps } from "@virtari-packages/native-fieldset";
import type { TextInputRef } from "@virtari-packages/native-utils";
import { Textarea, type TextareaProps } from "./Textarea";

type FieldPart = Pick<FieldProps,
  "label" | "description" | "error" | "afterControl" | "requiredLabel" | "metaLayout" | "descriptionAlign" | "errorAlign" | "counterAlign" | "labelProps" | "labelPlacement">;

export interface TextareaFieldProps extends FieldPart, Omit<TextareaProps, "style" | "ref"> {
  counter?: ReactNode;
  /** Counts the characters, against `maxLength` when there is one. */
  showCounter?: boolean;
  counterFormatter?: (current: number, maxLength?: number) => ReactNode;
  /** Lays out the whole field. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

const defaultCounterFormatter = (current: number, maxLength?: number): ReactNode => (maxLength !== undefined ? `${current}/${maxLength}` : current);

/** A textarea with its label, helper text, error and counter wired up. The ref is the input. */
export function TextareaField({
  label, description, error, afterControl, requiredLabel, metaLayout, descriptionAlign, errorAlign, counterAlign, labelProps, labelPlacement,
  counter, showCounter = false, counterFormatter = defaultCounterFormatter, invalid, required, disabled, readOnly, style,
  value, defaultValue, onChangeText, maxLength, ref, ...props
}: TextareaFieldProps) {
  const [own, setOwn] = useState(defaultValue ?? "");
  const text = value ?? own;
  return (
    <Field
      style={style}
      label={label}
      labelProps={labelProps}
      labelPlacement={labelPlacement}
      description={description}
      error={error}
      counter={counter ?? (showCounter ? counterFormatter(text.length, maxLength) : undefined)}
      afterControl={afterControl}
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
      <Textarea
        {...props}
        ref={ref}
        value={value}
        defaultValue={defaultValue}
        maxLength={maxLength}
        onChangeText={(next) => {
          if (value === undefined) setOwn(next);
          onChangeText?.(next);
        }}
      />
    </Field>
  );
}
