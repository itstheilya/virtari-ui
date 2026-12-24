import { useCallback, useRef, useState, type Ref, type RefCallback } from "react";

/** Reads the latest callback without changing identity. Never call it while rendering. */
export function useEvent<A extends unknown[], R>(handler: ((...args: A) => R) | undefined): (...args: A) => R | undefined {
  const latest = useRef(handler);
  latest.current = handler;
  return useCallback((...args: A) => latest.current?.(...args), []);
}

export interface ControllableStateOptions<T> {
  value?: T;
  defaultValue: T;
  onChange?: (value: T) => void;
}

/** Controlled when `value` is given, otherwise it keeps its own state. `onChange` runs only when the value differs. */
export function useControllableState<T>({ value, defaultValue, onChange }: ControllableStateOptions<T>): [T, (next: T | ((current: T) => T)) => void] {
  const [own, setOwn] = useState(defaultValue);
  const controlled = value !== undefined;
  const current = controlled ? value : own;
  const latest = useRef(current);
  latest.current = current;
  const emit = useEvent(onChange);
  const set = useCallback((next: T | ((current: T) => T)) => {
    const resolved = typeof next === "function" ? (next as (current: T) => T)(latest.current) : next;
    if (Object.is(resolved, latest.current)) return;
    if (!controlled) {
      latest.current = resolved;
      setOwn(resolved);
    }
    emit(resolved);
  }, [controlled, emit]);
  return [current, set];
}

export function mergeRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T> {
  return (node) => {
    for (const ref of refs) {
      if (typeof ref === "function") ref(node);
      else if (ref) (ref as { current: T | null }).current = node;
    }
  };
}

/** The consumer's handler runs first and may call `preventDefault()` to skip ours. */
export function composeHandlers<E>(theirs: ((event: E) => void) | null | undefined, ours: ((event: E) => void) | undefined) {
  return (event: E) => {
    theirs?.(event);
    if (!(event as { defaultPrevented?: boolean } | undefined)?.defaultPrevented) ours?.(event);
  };
}
