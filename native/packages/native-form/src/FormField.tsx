import { useMemo, useRef, type ReactElement } from "react";
import { useEvent } from "@virtari-packages/native-utils";
import { FormFieldContext, type FormFieldState, type FormMethods } from "./context";
import { useFormChanges, useFormMethods } from "./use-form-field";

export interface FormFieldControl {
  name: string;
  value: unknown;
  /** Takes the new value: pass it to `onChangeText`, `onValueChange` or `onCheckedChange`. */
  onChange(value: unknown): void;
  onBlur(): void;
  /** Give it to the control, so a failed submit can focus it. */
  ref(instance: unknown): void;
  disabled?: boolean;
}
export interface FormFieldRenderProps {
  field: FormFieldControl;
  fieldState: FormFieldState;
  formState: NonNullable<FormMethods["formState"]>;
}
export interface FormFieldProps {
  name: string;
  /** Validation rules, in the form library's own shape. */
  rules?: Record<string, unknown>;
  /** Used while the form has no value for this name. */
  defaultValue?: unknown;
  disabled?: boolean;
  render(props: FormFieldRenderProps): ReactElement;
}

type Focusable = { focus?: () => void; select?: () => void };
const untouched: FormFieldState = { invalid: false, isDirty: false, isTouched: false };

/** Connects one named value of the form to a control, and names the field for the parts inside `render`. */
export function FormField({ name, rules, defaultValue, disabled, render }: FormFieldProps) {
  const methods = useFormMethods();
  useFormChanges(methods, name);
  const registration = methods.register?.(name, disabled === undefined ? rules : { ...rules, disabled });
  const latest = useRef({ registration, methods });
  latest.current = { registration, methods };
  const control = useRef<Focusable | null>(null);
  // What the form library keeps as this field's element. It only ever asks it for focus.
  const handle = useMemo(() => ({
    focus: () => control.current?.focus?.(),
    select: () => control.current?.select?.(),
    setCustomValidity: () => undefined,
    reportValidity: () => true,
  }), []);
  const onChange = useEvent((next: unknown) => {
    const text = (next as { nativeEvent?: { text?: unknown } } | null)?.nativeEvent?.text;
    void latest.current.registration?.onChange({ target: { name, value: typeof text === "string" ? text : next }, type: "change" });
  });
  const onBlur = useEvent(() => {
    void latest.current.registration?.onBlur({ target: { name, value: latest.current.methods.getValues?.(name) }, type: "blur" });
  });
  const ref = useEvent((instance: unknown) => {
    control.current = instance as Focusable | null;
    latest.current.registration?.ref(instance ? handle : null);
  });
  const held = methods.watch ? methods.watch(name) : methods.getValues?.(name);
  const context = useMemo(() => ({ name }), [name]);
  return (
    <FormFieldContext.Provider value={context}>
      {render({
        field: { name, value: held === undefined ? defaultValue : held, onChange, onBlur, ref, disabled },
        fieldState: methods.getFieldState?.(name, methods.formState) ?? untouched,
        formState: methods.formState ?? {},
      })}
    </FormFieldContext.Provider>
  );
}

