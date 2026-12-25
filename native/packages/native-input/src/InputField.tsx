import { isValidElement, useRef, useState, type ReactNode, type Ref } from "react";
import type { StyleProp, ViewStyle } from "react-native";
import IconX from "@tabler/icons-react-native/IconX";
import { useField } from "@virtari-packages/native-core";
import { Field, type FieldProps } from "@virtari-packages/native-fieldset";
import { Icon } from "@virtari-packages/native-icons";
import { mergeRefs, type TextInputRef } from "@virtari-packages/native-utils";
import { Input, InputIcon, type InputProps } from "./Input";
import { InputAction, defaultCounterFormatter, trackedText } from "./InputAction";
import { InputShell } from "./InputShell";

type FieldPart = Pick<FieldProps,
  "label" | "description" | "error" | "afterControl" | "requiredLabel" | "metaLayout" | "descriptionAlign" | "errorAlign" | "counterAlign" | "labelProps" | "labelPlacement">;

export interface InputFieldProps extends FieldPart, Omit<InputProps, "style" | "ref"> {
  counter?: ReactNode;
  /** Counts the characters, against `maxLength` when there is one. */
  showCounter?: boolean;
  counterFormatter?: (current: number, maxLength?: number) => ReactNode;
  /** A clear button that buds off the field's end while there is text. */
  clearable?: boolean;
  /** Name of the clear button, in the app's language. */
  clearLabel?: string;
  /** Inside the frame before the text: an `Icon` without a size, or an `InputAddon`. */
  leftSection?: ReactNode;
  /** Inside the frame after the text. */
  rightSection?: ReactNode;
  /** Lays out the whole field. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}

/** An input with its label, helper text, error and counter wired up. The ref is the input. */
/** A bare `Icon` gets the place of an `InputIcon`. */
const iconInField = (section: ReactNode, side: "start" | "end") =>
  isValidElement(section) && section.type === Icon ? <InputIcon side={side}>{section}</InputIcon> : section;

export function InputField({
  label, description, error, afterControl, requiredLabel, metaLayout, descriptionAlign, errorAlign, counterAlign, labelProps, labelPlacement,
  counter, showCounter = false, counterFormatter = defaultCounterFormatter, clearable = false, clearLabel = "Clear", leftSection, rightSection,
  invalid, required, disabled, readOnly, style, value, defaultValue, onChangeText, maxLength, size, ref, ...props
}: InputFieldProps) {
  const input = useRef<TextInputRef>(null);
  const [own, setOwn] = useState(defaultValue ?? "");
  const { text, change } = trackedText(value, own, setOwn, onChangeText);
  const group = useField();
  const locked = (disabled ?? group?.disabled ?? false) || (readOnly ?? group?.readOnly ?? false);
  const clear = () => {
    input.current?.clear();
    change("");
    input.current?.focus();
  };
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
      <InputShell size={size}>
        {iconInField(leftSection, "start")}
        <Input {...props} ref={mergeRefs(input, ref)} size={size} value={value} defaultValue={defaultValue} onChangeText={change} maxLength={maxLength} />
        {iconInField(rightSection, "end")}
        {clearable ? <InputAction label={clearLabel} icon={IconX} onPress={clear} visible={text.length > 0 && !locked} /> : null}
      </InputShell>
    </Field>
  );
}
