import { SPRINGS, animateFrames, prefersReducedMotion, stepSpring, type Spring } from "@virtari-packages/utils";
import { useEffect, useRef, useState } from "react";

/** Follows `targets` on the settle spring. A change in the number of values jumps instead. */
export function useSpringValues(targets: readonly number[], from?: number): readonly number[] {
  const [values, setValues] = useState<readonly number[]>(() => (from === undefined ? targets : targets.map(() => from)));
  const springs = useRef<Spring[]>(values.map((x) => ({ x, v: 0 })));
  const key = targets.join("|");

  useEffect(() => {
    const goal = key ? key.split("|").map(Number) : [];
    if (springs.current.length !== goal.length || prefersReducedMotion()) {
      springs.current = goal.map((x) => ({ x, v: 0 }));
      setValues(goal);
      return;
    }
    return animateFrames((dt) => {
      let moving = false;
      springs.current.forEach((spring, i) => {
        if (stepSpring(spring, goal[i]!, SPRINGS.settle, dt)) moving = true;
      });
      setValues(springs.current.map((spring) => spring.x));
      return moving;
    });
  }, [key]);

  return values.length === targets.length ? values : targets;
}
