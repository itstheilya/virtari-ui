import { useMemo } from "react";
import { Platform, type GestureResponderEvent, type PointerEvent } from "react-native";
import { useSharedValue, type SharedValue } from "react-native-reanimated";

/** What happened and where, in window coordinates. 0: moved. 1: pressed. 2: lifted but still over the box, as a mouse. 3: gone. */
export type ShaderTouchEvent = [kind: 0 | 1 | 2 | 3, x: number, y: number];
/** The last few events and how many there were in all, so that each shader that listens can tell which ones are new to it. */
export interface ShaderTouchFeed { count: number; list: ShaderTouchEvent[] }

/** More events than this never arrive between two frames. */
const KEPT = 8;

function push(feed: SharedValue<ShaderTouchFeed>, kind: ShaderTouchEvent[0], x: number, y: number) {
  "worklet";
  (feed.modify as (change: (now: ShaderTouchFeed) => ShaderTouchFeed) => void)((now) => {
    "worklet";
    const list = now.list.slice(1 - KEPT);
    list.push([kind, x, y]);
    return { count: now.count + 1, list };
  });
}

export interface ShaderTouchHandlers {
  onTouchStart?: (event: GestureResponderEvent) => void;
  onTouchMove?: (event: GestureResponderEvent) => void;
  onTouchEnd?: (event: GestureResponderEvent) => void;
  onTouchCancel?: (event: GestureResponderEvent) => void;
  onPointerDown: (event: PointerEvent) => void;
  onPointerMove: (event: PointerEvent) => void;
  onPointerUp: (event: PointerEvent) => void;
  onPointerCancel?: (event: PointerEvent) => void;
  onPointerLeave: (event: PointerEvent) => void;
}

export interface ShaderTouch {
  /**
   * Spread these on the view whose touches the shader follows, usually the parent of a `fill` shader.
   * They only listen as the touch passes, so presses and scrolling inside work as before.
   */
  handlers: ShaderTouchHandlers;
  /** For a gesture of the app. A finger went down at this place in the window, such as `absoluteX` and `absoluteY`. Runs on either thread. */
  press: (x: number, y: number) => void;
  /** The finger or pointer is at this place in the window. */
  move: (x: number, y: number) => void;
  /** The finger lifted, or the gesture was taken over. Pass false for a mouse that is still over the box. */
  release: (gone?: boolean) => void;
  /** What the shader reads. */
  feed: SharedValue<ShaderTouchFeed>;
}

type Touch = { pageX: number; pageY: number };
const finger = (event: GestureResponderEvent): Touch => (event.nativeEvent.changedTouches?.[0] ?? event.nativeEvent) as Touch;

/**
 * Carries touches to a shader that cannot take them itself: `<Shader fill touch={touch} />` inside
 * `<Card {...touch.handlers}>`, or `touch.press`, `touch.move` and `touch.release` from a gesture.
 */
export function useShaderTouch(): ShaderTouch {
  const feed = useSharedValue<ShaderTouchFeed>({ count: 0, list: [] });
  return useMemo(() => {
    const press = (x: number, y: number) => { "worklet"; push(feed, 1, x, y); };
    const move = (x: number, y: number) => { "worklet"; push(feed, 0, x, y); };
    const release = (gone = true) => { "worklet"; push(feed, gone ? 3 : 2, 0, 0); };
    // A browser reports every kind of pointer the same way, and cancels it when the page starts to scroll.
    const handlers: ShaderTouchHandlers = Platform.OS === "web" ? {
      onPointerDown: (event) => press(event.nativeEvent.clientX, event.nativeEvent.clientY),
      onPointerMove: (event) => move(event.nativeEvent.clientX, event.nativeEvent.clientY),
      onPointerUp: (event) => release(event.nativeEvent.pointerType !== "mouse"),
      onPointerCancel: () => release(),
      onPointerLeave: () => release(),
    } : {
      onTouchStart: (event) => { const at = finger(event); press(at.pageX, at.pageY); },
      onTouchMove: (event) => { const at = finger(event); move(at.pageX, at.pageY); },
      onTouchEnd: () => release(),
      // The scroll view around it took the touch over.
      onTouchCancel: () => release(),
      // A mouse or trackpad. A finger is already reported above.
      onPointerDown: (event) => { if (event.nativeEvent.pointerType !== "touch") press(event.nativeEvent.pageX, event.nativeEvent.pageY); },
      onPointerMove: (event) => { if (event.nativeEvent.pointerType !== "touch") move(event.nativeEvent.pageX, event.nativeEvent.pageY); },
      onPointerUp: (event) => { if (event.nativeEvent.pointerType !== "touch") release(false); },
      onPointerLeave: (event) => { if (event.nativeEvent.pointerType !== "touch") release(); },
    };
    return { handlers, press, move, release, feed };
  }, [feed]);
}
