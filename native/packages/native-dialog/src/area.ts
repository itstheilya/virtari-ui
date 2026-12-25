import { useCallback, useEffect, useRef, useState } from "react";
import { useWindowDimensions, type LayoutChangeEvent } from "react-native";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { useReducedMotion } from "@virtari-packages/native-core";
import { useKeyboardInset } from "@virtari-packages/native-primitives";
import { fadeTo, type ViewRef } from "@virtari-packages/native-utils";

export interface ModalArea {
  /** Give both to the full-screen view the panel is placed in. */
  ref: { current: ViewRef | null };
  onLayout: (event: LayoutChangeEvent) => void;
  width: number;
  height: number;
  /** Points of this area the keyboard covers, as soon as it starts to move. */
  keyboard: number;
  /** The same, animated along with the keyboard. */
  keyboardInset: SharedValue<number>;
}

/** The space a modal can use, and how much of it a docked keyboard covers. */
export function useModalArea(active: boolean): ModalArea {
  const window = useWindowDimensions();
  const reduced = useReducedMotion();
  const ref = useRef<ViewRef | null>(null);
  const [box, setBox] = useState<{ width: number; height: number } | null>(null);
  const { inset, duration } = useKeyboardInset(active);
  const keyboardInset = useSharedValue(0);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBox((now) => (now?.width === width && now.height === height ? now : { width, height }));
  }, []);

  const width = box?.width || window.width, height = box?.height || window.height;
  const keyboard = Math.min(inset, height);
  useEffect(() => {
    keyboardInset.value = reduced ? keyboard : fadeTo(keyboard, duration, "ios");
  // The duration belongs to the change it came with.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyboard, reduced, keyboardInset]);

  return { ref, onLayout, width, height, keyboard, keyboardInset };
}
