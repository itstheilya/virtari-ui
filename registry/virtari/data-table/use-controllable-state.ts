import { useCallback, useRef, useState } from "react";
import type { Dispatch, SetStateAction } from "react";

type Updater<T> = T | ((prev: T) => T);

export interface UseControllableStateOptions<T> {
  value?: T;
  defaultValue: T;
  onChange?: (next: T) => void;
}

export function useControllableState<T>({
  value,
  defaultValue,
  onChange,
}: UseControllableStateOptions<T>): [T, Dispatch<SetStateAction<T>>] {
  const isControlled = value !== undefined;
  const [internal, setInternal] = useState<T>(defaultValue);
  const current = isControlled ? (value as T) : internal;

  /* Releasing control (value -> undefined) returns to the default. */
  const [wasControlled, setWasControlled] = useState(isControlled);
  if (wasControlled !== isControlled) {
    setWasControlled(isControlled);
    if (!isControlled) setInternal(defaultValue);
  }

  const onChangeRef = useRef(onChange);
  onChangeRef.current = onChange;

  /* Functional updates in one event must build on each other. */
  const committedRef = useRef(current);
  committedRef.current = current;
  const latestRef = useRef(current);
  latestRef.current = current;

  const set = useCallback<Dispatch<SetStateAction<T>>>(
    (next) => {
      const resolved =
        typeof next === "function"
          ? (next as (prev: T) => T)(latestRef.current)
          : next;
      latestRef.current = resolved;
      if (isControlled) {
        /* A parent may reject the change without rendering. */
        queueMicrotask(() => {
          latestRef.current = committedRef.current;
        });
      } else {
        setInternal(resolved);
      }
      onChangeRef.current?.(resolved);
    },
    [isControlled],
  );

  return [current, set];
}

export function resolveUpdater<T>(updater: Updater<T>, prev: T): T {
  return typeof updater === "function" ? (updater as (p: T) => T)(prev) : updater;
}
