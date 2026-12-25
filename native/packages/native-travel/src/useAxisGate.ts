import { GestureStateManager } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";

interface Touches { handlerTag: number; numberOfTouches: number; changedTouches: readonly { id: number; x: number; y: number; absoluteX: number; absoluteY: number }[] }

export interface AxisGateOptions {
  /** Drags up and down. Default false: sideways. */
  vertical?: boolean;
  /** Points a finger may wander before it is asked which way it went. Default 8: a tap often wavers 4 to 6. */
  slop?: number;
}

/**
 * Whether a finger drags a part or scrolls the page, asked once and by direction: it drags when it went further along the
 * axis than across it, and is given up otherwise. Two fixed offsets cannot tell: a slanted scroll passes the short one first.
 * Give its two handlers to `usePanGesture` with `manualActivation: true`, by name (a spread is not made a worklet), and measure the drag from where the finger landed.
 */
export function useAxisGate({ vertical = false, slop = 8 }: AxisGateOptions = {}) {
  const start = useSharedValue({ x: 0, y: 0, id: 0 });
  /** On web a gesture that was given up still reports moves. */
  const asking = useSharedValue(false);
  return {
    onTouchesDown: (event: Touches) => {
      "worklet";
      const touch = event.changedTouches[0];
      // Another finger that lands does not start it over.
      if (!touch || event.numberOfTouches > 1) return;
      start.value = { x: touch.absoluteX, y: touch.absoluteY, id: touch.id };
      asking.value = true;
    },
    onTouchesMove: (event: Touches) => {
      "worklet";
      if (!asking.value) return;
      const touch = event.changedTouches.find((entry) => entry.id === start.value.id);
      if (!touch) return;
      const x = Math.abs(touch.absoluteX - start.value.x), y = Math.abs(touch.absoluteY - start.value.y);
      const along = vertical ? y : x, across = vertical ? x : y;
      if (Math.max(along, across) <= slop) return;
      asking.value = false;
      if (along >= across) GestureStateManager.activate(event.handlerTag);
      else GestureStateManager.fail(event.handlerTag);
    },
  };
}
