import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { FormScopeContext, inReadingOrder, type FormScope, type FormScopeEntry } from "@virtari-packages/native-fieldset";
import { useEvent } from "@virtari-packages/native-utils";
import { FormMethodsContext, type FormMethods } from "./context";

/** Long enough for a form to drop errors that no longer apply before the fields are judged again. */
const RECHECK_MS = 60;

export interface FormProps extends FormMethods {
  /**
   * Runs when the return key is pressed in the last field, and from `useFormSubmit()`.
   * With react-hook-form: `onSubmit={methods.handleSubmit(save)}`.
   */
  onSubmit?: () => unknown;
  /** After a failed submit, move focus to the first invalid text field. */
  focusFirstInvalid?: boolean;
  children?: ReactNode;
}

/**
 * The scope of one form. Spread react-hook-form's methods on it as on the web,
 * `<Form {...methods} onSubmit={…}>`, or use it with no methods at all. Inside it
 * the return key walks through the text fields and submits from the last one,
 * and a field that is still invalid after a submit shakes and takes focus.
 */
export function Form({ onSubmit, focusFirstInvalid = true, children, ...methods }: FormProps) {
  const entries = useRef<FormScopeEntry[]>([]);
  const [, setVersion] = useState(0);
  const [own, setOwn] = useState(0);
  const run = useEvent(onSubmit);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  const register = useCallback((entry: FormScopeEntry) => {
    entries.current = [...entries.current, entry];
    setVersion((n) => n + 1);
    return () => {
      entries.current = entries.current.filter((item) => item !== entry);
      setVersion((n) => n + 1);
    };
  }, []);
  const after = (entry: FormScopeEntry) => {
    const order = inReadingOrder(entries.current);
    return order.slice(order.indexOf(entry) + 1).find((item) => item.enabled());
  };
  const submit = useCallback(() => {
    void Promise.resolve(run()).catch(() => undefined).then(() => {
      setTimeout(() => { if (alive.current) setOwn((n) => n + 1); }, RECHECK_MS);
    });
  }, [run]);

  // Reading these subscribes the form's owner, so a submit made any other way is counted too.
  const attempt = own + (methods.formState?.submitCount ?? 0);
  const scope: FormScope = {
    register,
    hasNext: (entry) => after(entry) !== undefined,
    focusNext(entry) {
      const next = after(entry);
      next?.focus();
      return next !== undefined;
    },
    submit,
    attempt,
  };

  const seen = useRef(attempt);
  useEffect(() => {
    if (attempt === seen.current) return;
    seen.current = attempt;
    if (focusFirstInvalid) inReadingOrder(entries.current).find((entry) => entry.enabled() && entry.invalid())?.focus();
  }, [attempt, focusFirstInvalid]);

  // A new object each time: react-hook-form keeps one methods object for the life of the form, and fields must still hear its changes.
  return (
    <FormMethodsContext.Provider value={{ methods }}>
      <FormScopeContext.Provider value={scope}>{children}</FormScopeContext.Provider>
    </FormMethodsContext.Provider>
  );
}
