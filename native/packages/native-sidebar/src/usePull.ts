import { GestureStateManager, usePanGesture } from "react-native-gesture-handler";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { rubberBand } from "@virtari-packages/native-utils";
import type { DrawerMotion } from "./context";
import { SIDEBAR } from "./Sidebar.tokens";

/** Lets a finger move the drawer: from a strip at the edge of the page when `page` is given, otherwise from anywhere. */
export function usePull({ position, width, from, grab, release }: DrawerMotion, { enabled = true, edge = 0, page }: { enabled?: boolean; edge?: number; page?: SharedValue<number> }) {
  const start = useSharedValue({ x: 0, y: 0 });
  /** The touch may pull. On the web a gesture that fails on touch down goes on sending moves. */
  const armed = useSharedValue(false);
  const held = useSharedValue(0), origin = useSharedValue(0), dragging = useSharedValue(false), speed = useSharedValue(0);
  return usePanGesture({
    // @ts-expect-error Not in the types. Without it, browsers block scrolling again after every render.
    touchAction: "pan-y",
    enabled,
    manualActivation: true,
    onTouchesDown: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      armed.value = !!touch && (!page || (from === 1 ? touch.x : page.value - touch.x) <= edge);
      if (!touch || !armed.value) { GestureStateManager.fail(event.handlerTag); return; }
      start.value = { x: touch.x, y: touch.y };
    },
    onTouchesMove: (event) => {
      "worklet";
      const touch = event.changedTouches[0];
      if (!touch || !armed.value || dragging.value) return;
      const along = Math.abs(touch.x - start.value.x), across = Math.abs(touch.y - start.value.y);
      if (across > 10 && across > along) GestureStateManager.fail(event.handlerTag);
      else if (along > 8 && along >= across) GestureStateManager.activate(event.handlerTag);
    },
    onActivate: (event) => {
      "worklet";
      dragging.value = true;
      held.value = position.value;
      origin.value = event.translationX;
      speed.value = 0;
      scheduleOnRN(grab);
    },
    onUpdate: (event) => {
      "worklet";
      speed.value = (from * event.velocityX) / width.value;
      const wanted = held.value * width.value + from * (event.translationX - origin.value);
      const kept = Math.min(width.value, Math.max(0, wanted));
      position.value = (kept + (wanted > kept ? rubberBand(wanted - kept, SIDEBAR.bleed * 0.75) : 0)) / width.value;
    },
    onFinalize: (event) => {
      "worklet";
      if (!dragging.value) return;
      dragging.value = false;
      scheduleOnRN(release, !event.canceled ? position.value + speed.value * 0.2 > 0.5 : held.value > 0.5, speed.value);
    },
  });
}
