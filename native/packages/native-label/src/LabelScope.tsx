import { createContext, useContext, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useEvent } from "@virtari-packages/native-utils";

interface LabelTarget {
  register(focus: () => void): () => void;
  press(): void;
}
const LabelTargetContext = createContext<LabelTarget | null>(null);

/**
 * Joins a label to the control it names, the way `htmlFor` does on the web:
 * a press on any `Label` inside focuses the control that called `useLabelTarget`.
 */
export function LabelScope({ children }: { children?: ReactNode }) {
  const targets = useRef<Array<() => void>>([]);
  const value = useMemo<LabelTarget>(() => ({
    register(focus) {
      targets.current.push(focus);
      return () => { targets.current = targets.current.filter((item) => item !== focus); };
    },
    press() { targets.current[0]?.(); },
  }), []);
  return <LabelTargetContext.Provider value={value}>{children}</LabelTargetContext.Provider>;
}

/** Call from a control: `focus` runs when its label is pressed. Does nothing outside a `LabelScope`. */
export function useLabelTarget(focus: (() => void) | undefined) {
  const scope = useContext(LabelTargetContext);
  const run = useEvent(focus);
  const enabled = focus !== undefined;
  useEffect(() => (scope && enabled ? scope.register(run) : undefined), [scope, enabled, run]);
}

export const useLabelPress = () => useContext(LabelTargetContext)?.press;
