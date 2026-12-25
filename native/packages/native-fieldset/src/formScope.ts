import { createContext, useContext, useEffect, useMemo, useRef } from "react";
import { useEvent } from "@virtari-packages/native-utils";

export interface FormScopeEntry {
  focus(): void;
  /** The host node, used to keep fields in reading order when the platform can compare positions. */
  node(): unknown;
  invalid(): boolean;
  /** False for a control that cannot take focus now. It is skipped. */
  enabled(): boolean;
  /** The `Field` or `FormItem` around it: what to bring into view with it, and what to say. */
  field?(): FormScopePlace | null;
}

/** A whole field, whatever its control, so a failed submit can find the first invalid one. */
export interface FormScopePlace {
  node(): unknown;
  invalid(): boolean;
  /** Its label and error, for an announcement. */
  words(): string;
  /** A text field inside it has registered itself, so it is reached through that. */
  hasText(): boolean;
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
  registerPlace?(place: FormScopePlace): () => void;
  /** Scrolls the form's scroller, when it has one, until the node is in view. */
  reveal?(node: unknown): void;
  /** A scroller inside the form offers its `reveal` here. */
  setScroller?(reveal: ((node: unknown) => void) | null): void;
}
export const FormScopeContext = createContext<FormScope | null>(null);
export const useFormScope = () => useContext(FormScopeContext);

type Comparable = { compareDocumentPosition?: (other: unknown) => number };
const FOLLOWING = 4;

/** Reading order where nodes can be compared (web, and the new architecture), mount order elsewhere. */
export function inReadingOrder<T extends { node(): unknown }>(entries: T[]): T[] {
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

interface PlaceLink extends FormScopePlace { claim(): () => void }
const PlaceContext = createContext<PlaceLink | null>(null);
/** Put around the children of a field by `useFormScopePlace`'s owner. */
export const FormScopePlaceProvider = PlaceContext.Provider;

/**
 * Registers a `Field` or `FormItem` with the surrounding `Form`, so the first invalid
 * one is scrolled into view and spoken after a failed submit, text field or not.
 * Give the result to `FormScopePlaceProvider` around the control.
 */
export function useFormScopePlace(node: () => unknown, invalid: boolean, words: string) {
  const scope = useFormScope();
  const state = useRef({ invalid, words });
  state.current = { invalid, words };
  const find = useEvent(node);
  const texts = useRef(0);
  const place = useMemo<PlaceLink>(() => ({
    node: () => find(),
    invalid: () => state.current.invalid,
    words: () => state.current.words,
    hasText: () => texts.current > 0,
    claim: () => { texts.current++; return () => { texts.current--; }; },
  }), [find]);
  const register = scope?.registerPlace;
  useEffect(() => register?.(place), [register, place]);
  return place;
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
  const place = useContext(PlaceContext);
  const state = useRef({ invalid, enabled });
  state.current = { invalid, enabled };
  const run = useEvent(focus);
  const find = useEvent(node);
  const entry = useMemo<FormScopeEntry>(() => ({
    focus: () => { run(); },
    node: () => find(),
    invalid: () => state.current.invalid,
    enabled: () => state.current.enabled,
    field: () => place,
  }), [run, find, place]);
  useEffect(() => place?.claim(), [place]);
  // `register` keeps its identity while the scope object changes with every render of the form.
  const register = scope?.register;
  useEffect(() => register?.(entry), [register, entry]);
  return {
    inForm: scope !== null,
    last: scope ? !scope.hasNext(entry) : true,
    advance: () => { if (scope && !scope.focusNext(entry)) scope.submit(); },
    /** Scrolls the form's scroller until this field, with its label and error, is in view. */
    reveal: () => scope?.reveal?.(place?.node() ?? find()),
  };
}
