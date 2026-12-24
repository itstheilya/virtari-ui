import { createContext, useContext } from "react";

/**
 * What a field tells the control inside it. `Field`, `FormItem` and the `*Field`
 * components provide it; every control reads it with `useFieldControl`.
 */
export interface FieldState {
  /** nativeID of the label, for `accessibilityLabelledBy`. */
  labelId?: string;
  /** Label words. iOS has no labelled-by relation, so controls speak this. */
  label?: string;
  /** Helper and error words, spoken as the hint. */
  description?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}
export const FieldContext = createContext<FieldState | null>(null);
export const useField = () => useContext(FieldContext);

export interface FieldControlProps {
  accessibilityLabel?: string;
  accessibilityLabelledBy?: string | string[];
  accessibilityHint?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
}

/** Merges a control's own props with its field. Own props win. */
export function useFieldControl(props: FieldControlProps) {
  const field = useField();
  const invalid = props.invalid ?? field?.invalid ?? false;
  const required = props.required ?? field?.required ?? false;
  return {
    invalid,
    required,
    disabled: props.disabled ?? field?.disabled ?? false,
    readOnly: props.readOnly ?? field?.readOnly ?? false,
    accessibilityProps: {
      accessibilityLabel: props.accessibilityLabel ?? field?.label,
      accessibilityLabelledBy: props.accessibilityLabelledBy ?? (props.accessibilityLabel ? undefined : field?.labelId),
      accessibilityHint: props.accessibilityHint ?? field?.description,
    },
  };
}
