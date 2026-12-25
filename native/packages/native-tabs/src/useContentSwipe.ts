import { usePanGesture } from "react-native-gesture-handler";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useReducedMotion } from "@virtari-packages/native-core";
import { useAxisGate } from "@virtari-packages/native-travel";
import { rubberBand, springTo, useEvent } from "@virtari-packages/native-utils";
import { neighbour, useTabs } from "./context";

export interface ContentSwipeOptions {
  enabled: boolean;
  /** Panel values in order. Without it the order of the tabs is used. */
  order: string[] | null;
  /** Points a drag must cover to change the tab. A quick flick also does. */
  threshold: number;
  /** The most the content follows the finger, or 0 to follow it all the way. */
  maxOffset: number;
  /** Width of the swiped area. A drag this long moves the indicator one whole tab. */
  width: SharedValue<number>;
}

/** Past the first or last tab the content gives this much and no more. */
const END_GIVE = 56;
const FLICK = 600;

/**
 * A sideways drag on the content. The content follows the finger, the indicator
 * in the list moves with it, and letting go past the threshold selects the next tab.
 */
export function useContentSwipe({ enabled, order, threshold, maxOffset, width }: ContentSwipeOptions) {
  const { boxes, current, pull, pullFrom, pullTo, rtl, select } = useTabs();
  const reduced = useReducedMotion();
  const drag = useSharedValue(0);
  const live = useSharedValue(false);
  const target = useSharedValue<string | null>(null);
  // The end event carries neither distance nor speed.
  const travelled = useSharedValue(0);
  const speed = useSharedValue(0);
  const sign = rtl ? -1 : 1;
  const choose = useEvent(select);

  const gate = useAxisGate({ slop: 12 });
  const origin = useSharedValue(0);
  const gesture = usePanGesture({
    enabled,
    manualActivation: true,
    onTouchesDown: gate.onTouchesDown,
    onTouchesMove: gate.onTouchesMove,
    onActivate: (event) => {
      "worklet";
      live.value = true;
      travelled.value = speed.value = 0;
      pullFrom.value = current.value;
      // From where the content is, so it neither skips the way to activation nor jumps when caught as it settles.
      origin.value = event.translationX - drag.value;
    },
    onUpdate: (event) => {
      "worklet";
      const moved = event.translationX - origin.value;
      travelled.value = moved;
      speed.value = event.velocityX;
      const to = neighbour(boxes.value, order, current.value, moved * sign < 0 ? 1 : -1);
      target.value = to;
      if (reduced) return;
      if (to === null) {
        drag.value = rubberBand(moved, END_GIVE);
        pull.value = 0;
        return;
      }
      drag.value = maxOffset > 0 ? Math.max(-maxOffset, Math.min(maxOffset, moved)) : moved;
      pullTo.value = to;
      pull.value = Math.min(1, Math.abs(moved) / Math.max(width.value, 1));
    },
    onFinalize: (event) => {
      "worklet";
      if (!live.value) return;
      live.value = false;
      const moved = travelled.value;
      const flicked = Math.abs(speed.value) > FLICK && speed.value * moved > 0;
      if (!event.canceled && target.value !== null && (Math.abs(moved) >= threshold || flicked)) scheduleOnRN(choose, target.value);
      drag.value = springTo(0, "settle", reduced);
      pull.value = springTo(0, "settle", reduced);
    },
  });

  return { gesture, drag };
}
