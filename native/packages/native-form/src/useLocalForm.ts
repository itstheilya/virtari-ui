import { useMemo, useReducer, useRef } from "react";
import { useEvent } from "@virtari-packages/native-utils";
import type { FormFieldState } from "./context";

export type LocalFormErrors<V> = Partial<Record<keyof V & string, string | undefined | null | false>>;
export interface LocalFormOptions<V> {
  defaultValues: V;
  /** Returns a message for each value that is wrong. Runs on submit, and on every change after the first submit. */
  validate?: (values: V) => LocalFormErrors<V> | undefined;
}

/**
 * A small form store with the shape `Form` expects, for forms that do not need
 * a form library: values, one validate function, touched and dirty flags.
 * `<Form {...form} onSubmit={form.handleSubmit(save)}>`.
 */
export function useLocalForm<V extends Record<string, unknown>>({ defaultValues, validate }: LocalFormOptions<V>) {
  const [, bump] = useReducer((n: number) => n + 1, 0);
  const check = useEvent(validate);
  const store = useRef({
    defaults: defaultValues,
    values: { ...defaultValues },
    errors: {} as Record<string, string>,
    touched: {} as Record<string, boolean>,
    dirty: {} as Record<string, boolean>,
    submitCount: 0,
    isSubmitting: false,
  }).current;

  return useMemo(() => {
    const revalidate = () => {
      store.errors = Object.fromEntries(Object.entries(check(store.values) ?? {}).filter((entry): entry is [string, string] => Boolean(entry[1])));
    };
    const setValue = (name: keyof V & string, value: unknown) => {
      store.values = { ...store.values, [name]: value };
      store.dirty[name] = !Object.is(value, store.defaults[name]);
      if (store.submitCount > 0) revalidate();
      bump();
    };
    return {
      register(name: keyof V & string) {
        return {
          name,
          onChange: (event: { target: { value: unknown } }) => setValue(name, event.target.value),
          onBlur: () => { store.touched[name] = true; bump(); },
          ref: () => undefined,
        };
      },
      watch: (name?: keyof V & string) => (name === undefined ? store.values : store.values[name]),
      getValues: (name?: keyof V & string) => (name === undefined ? store.values : store.values[name]),
      setValue,
      getFieldState(name: keyof V & string): FormFieldState {
        const message = store.errors[name];
        return { invalid: Boolean(message), isDirty: Boolean(store.dirty[name]), isTouched: Boolean(store.touched[name]), error: message ? { type: "validate", message } : undefined };
      },
      get formState() {
        return { errors: store.errors, submitCount: store.submitCount, isSubmitting: store.isSubmitting, isSubmitted: store.submitCount > 0, isValid: Object.keys(store.errors).length === 0 };
      },
      handleSubmit(onValid: (values: V) => unknown, onInvalid?: (errors: Record<string, string>) => unknown) {
        return async () => {
          revalidate();
          const valid = Object.keys(store.errors).length === 0;
          store.isSubmitting = valid;
          bump();
          try {
            await (valid ? onValid(store.values) : onInvalid?.(store.errors));
          } finally {
            store.isSubmitting = false;
            store.submitCount += 1;
            bump();
          }
        };
      },
      reset(values: V = store.defaults) {
        Object.assign(store, { defaults: values, values: { ...values }, errors: {}, touched: {}, dirty: {}, submitCount: 0 });
        bump();
      },
    };
  }, [store, check]);
}
