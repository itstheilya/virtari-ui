import { useCallback, useEffect, useState } from "react";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useReducedMotion, type SpringName } from "@virtari-packages/native-core";
import { fadeTo, springTo } from "@virtari-packages/native-utils";

export interface PresenceOptions {
  /** Spring that brings it in. Default `slide`. */
  spring?: SpringName;
  /** Milliseconds to leave. Exits are shorter than entrances and never bounce. Default 150. */
  exit?: number;
  /** Hold the entrance until this is true, for content that has to be measured first. */
  ready?: boolean;
}
export interface Presence {
  /** Keep rendering while true: it stays until the exit has finished. */
  mounted: boolean;
  /** 0 closed, 1 open, a little over 1 while the spring lands. For movement. */
  progress: SharedValue<number>;
  /** 0 to 1 without overshoot. For opacity. */
  opacity: SharedValue<number>;
}

/** Enter and exit for anything that opens. */
export function usePresence(open: boolean, { spring = "slide", exit = 150, ready = true }: PresenceOptions = {}): Presence {
  const reduced = useReducedMotion();
  const [present, setPresent] = useState(open);
  const progress = useSharedValue(0);
  const opacity = useSharedValue(0);
  const gone = useCallback(() => setPresent(false), []);
  if (open && !present) setPresent(true);

  useEffect(() => {
    if (open) {
      if (!ready) return;
      progress.value = springTo(1, spring, reduced);
      opacity.value = fadeTo(1, "fast");
    } else if (present) {
      if (!reduced) progress.value = fadeTo(0, exit);
      opacity.value = fadeTo(0, exit, "swift", reduced, (finished) => {
        "worklet";
        if (!finished) return;
        progress.value = 0;
        scheduleOnRN(gone);
      });
    }
  // `present` only follows `open`; reacting to it would restart the exit.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open, ready, reduced, exit, spring]);

  return { mounted: open || present, progress, opacity };
}
