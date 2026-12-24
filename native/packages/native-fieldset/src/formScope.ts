import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { useEvent } from "@virtari-packages/native-utils";

export interface FormScopeEntry {
  focus(): void;
  /** The host node, used to keep fields in reading order when the platform can compare positions. */
  node(): unknown;
  invalid(): boolean;
  /** False for a control that cannot take focus now. It is skipped. */
  enabled(): boolean;
}

/** What a `Form` gives the text fields inside it: the order to move through them, and what submitting means. */
export interface FormScope {
  register(entry: FormScopeEntry): () => void;
  /** Focuses the field after this one. False when there is none. */
  focusNext(entry: FormScopeEntry): boolean;
  hasNext(entry: FormScopeEntry): boolean;
  submit(): void;
  /** Counts submit attempts, so a field that is still invalid can say so again. */
  attempt: number;
}
export const FormScopeContext = createContext<FormScope | null>(null);
export const useFormScope = () => useContext(FormScopeContext);

type Comparable = { compareDocumentPosition?: (other: unknown) => number };
const FOLLOWING = 4;

/** Reading order where nodes can be compared (web, and the new architecture), mount order elsewhere. */
export function inReadingOrder(entries: FormScopeEntry[]): FormScopeEntry[] {
  return entries
    .map((entry, index) => ({ entry, index, node: entry.node() as Comparable | null }))
    .sort((a, b) => {
      if (a.node && b.node && typeof a.node.compareDocumentPosition === "function") {
        const position = a.node.compareDocumentPosition(b.node);
        if (position) return position & FOLLOWING ? -1 : 1;
      }
      return a.index - b.index;
    })
    .map((item) => item.entry);
}

export interface FormScopeFieldOptions {
  focus: () => void;
  node: () => unknown;
  invalid: boolean;
  enabled: boolean;
}

/**
 * Registers a text field with the surrounding `Form`. `advance()` moves to the
 * next field, or submits from the last one. `last` picks the return key.
 */
export function useFormScopeField({ focus, node, invalid, enabled }: FormScopeFieldOptions) {
  const scope = useFormScope();
  const state = useRef({ invalid, enabled });
  state.current = { invalid, enabled };
  const run = useEvent(focus);
  const find = useEvent(node);
  const entry = useMemo<FormScopeEntry>(() => ({
    focus: () => { run(); },
    node: () => find(),
    invalid: () => state.current.invalid,
    enabled: () => state.current.enabled,
  }), [run, find]);
  // `register` keeps its identity while the scope object changes with every render of the form.
  const register = scope?.register;
  useEffect(() => register?.(entry), [register, entry]);
  return {
    inForm: scope !== null,
    last: scope ? !scope.hasNext(entry) : true,
    advance: () => { if (scope && !scope.focusNext(entry)) scope.submit(); },
  };
}
