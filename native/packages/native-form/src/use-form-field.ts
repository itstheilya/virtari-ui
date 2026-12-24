import { useContext, useEffect, useReducer } from "react";
import { useFormScope } from "@virtari-packages/native-fieldset";
import { FormFieldContext, FormItemContext, FormMethodsContext, type FormFieldError, type FormMethods } from "./context";

export interface UseFormFieldReturn {
  id: string;
  name: string;
  /** `nativeID` of the label. */
  formLabelId: string;
  error: FormFieldError | undefined;
  invalid: boolean;
  isDirty: boolean;
  isTouched: boolean;
}

/** The methods spread on the surrounding `Form`. */
export function useFormMethods(): FormMethods {
  const form = useContext(FormMethodsContext);
  if (!form) throw new Error("This must be used within <Form>.");
  return form.methods;
}

/** Re-renders when the form's state or values change, where the form can say so. */
export function useFormChanges(methods: FormMethods, name: string) {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const { subscribe } = methods;
  useEffect(() => subscribe?.({ name, formState: { values: true, errors: true, touchedFields: true, dirtyFields: true, isSubmitted: true }, callback: bump }), [subscribe, name]);
}

/** State of the field around a form part: its error, and whether it was touched or changed. */
export function useFormField(): UseFormFieldReturn {
  const field = useContext(FormFieldContext);
  const item = useContext(FormItemContext);
  if (!field) throw new Error("useFormField must be used within <FormField>.");
  if (!item) throw new Error("useFormField must be used within <FormItem>.");
  const methods = useFormMethods();
  useFormChanges(methods, field.name);
  const state = methods.getFieldState?.(field.name, methods.formState);
  return {
    id: item.id,
    name: field.name,
    formLabelId: `${item.id}-form-item-label`,
    error: state?.error,
    invalid: state?.invalid ?? false,
    isDirty: state?.isDirty ?? false,
    isTouched: state?.isTouched ?? false,
  };
}

/** Submits the surrounding `Form` the way the return key does, so a submit button gets the same shake and focus. */
export function useFormSubmit(): () => void {
  const scope = useFormScope();
  if (!scope) throw new Error("useFormSubmit must be used within <Form>.");
  return scope.submit;
}
