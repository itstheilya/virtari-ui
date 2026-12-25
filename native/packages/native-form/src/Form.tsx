import { useCallback, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { AccessibilityInfo } from "react-native";
import { FormScopeContext, inReadingOrder, type FormScope, type FormScopeEntry, type FormScopePlace } from "@virtari-packages/native-fieldset";
import { useEvent } from "@virtari-packages/native-utils";
import { FormMethodsContext, FormScrollContext, type FormMethods } from "./context";

/** Long enough for a form to drop errors that no longer apply before the fields are judged again. */
const RECHECK_MS = 60;
/** Two reports of a failed submit closer than this are the same submit. */
const SAME_SUBMIT_MS = 400;

export interface FormProps extends FormMethods {
  /**
   * Runs when the return key is pressed in the last field, and from `useFormSubmit()`.
   * With react-hook-form: `onSubmit={methods.handleSubmit(save)}`.
   */
  onSubmit?: () => unknown;
  /** After a failed submit, scroll the first invalid field into view, and focus it when it is a text field. */
  focusFirstInvalid?: boolean;
  children?: ReactNode;
}

/**
 * The scope of one form. Spread react-hook-form's methods on it as on the web,
 * `<Form {...methods} onSubmit={…}>`, or use it with no methods at all. Inside it
 * the return key walks through the text fields and submits from the last one,
 * and after a failed submit the fields that are still invalid shake and the first
 * one is brought into view, focused and spoken.
 */
export function Form({ onSubmit, focusFirstInvalid = true, children, ...methods }: FormProps) {
  const entries = useRef<FormScopeEntry[]>([]);
  const places = useRef<FormScopePlace[]>([]);
  const outer = useContext(FormScrollContext);
  const inner = useRef<((node: unknown) => void) | null>(null);
  const reveal = useEvent((node: unknown) => { if (node) (inner.current ?? outer?.reveal)?.(node); });
  const setScroller = useCallback((next: ((node: unknown) => void) | null) => { inner.current = next; }, []);
  const registerPlace = useCallback((place: FormScopePlace) => {
    turn.current.set(place, turns.current++);
    places.current = [...places.current, place];
    return () => { places.current = places.current.filter((item) => item !== place); };
  }, []);
  const [, setVersion] = useState(0);
  const [own, setOwn] = useState(0);
  const run = useEvent(onSubmit);
  const alive = useRef(true);
  useEffect(() => () => { alive.current = false; }, []);

  // Where nodes cannot be compared, the order things registered in stands for reading order, for text fields and whole fields alike.
  const turn = useRef(new WeakMap<object, number>());
  const turns = useRef(0);
  const register = useCallback((entry: FormScopeEntry) => {
    turn.current.set(entry, turns.current++);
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
      if (next) reveal(next.field?.()?.node() ?? next.node());
      return next !== undefined;
    },
    submit,
    attempt,
    registerPlace,
    reveal,
    setScroller,
  };

  const seen = useRef(attempt);
  const spoken = useRef("");
  const judged = useRef(0);
  useEffect(() => {
    if (attempt === seen.current) return;
    seen.current = attempt;
    // A text field is reached through itself, any other control through the field around it.
    const failed = inReadingOrder<FormScopeEntry | FormScopePlace>([
      ...entries.current.filter((entry) => entry.enabled() && entry.invalid()),
      ...places.current.filter((place) => place.invalid() && !place.hasText()),
    ].sort((a, b) => (turn.current.get(a) ?? 0) - (turn.current.get(b) ?? 0)))[0];
    const place = failed && "focus" in failed ? failed.field?.() : failed;
    const words = place?.words() ?? "";
    // New errors speak for themselves. One that is still there is said again, or a second try is met with silence.
    // A form library's own count and this form's recheck both report one submit, so the two are told apart by time.
    const again = Date.now() - judged.current > SAME_SUBMIT_MS;
    judged.current = Date.now();
    if (again && words && words === spoken.current) AccessibilityInfo.announceForAccessibility(words);
    if (again || words) spoken.current = words;
    if (!failed || !focusFirstInvalid) return;
    if ("focus" in failed) failed.focus();
    reveal((place ?? failed).node());
  }, [attempt, focusFirstInvalid, reveal]);

  // A new object each time: react-hook-form keeps one methods object for the life of the form, and fields must still hear its changes.
  return (
    <FormMethodsContext.Provider value={{ methods }}>
      <FormScopeContext.Provider value={scope}>{children}</FormScopeContext.Provider>
    </FormMethodsContext.Provider>
  );
}
