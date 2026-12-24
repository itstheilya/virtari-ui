import { useCallback, useEffect, useRef, useState } from "react";
import { Keyboard, Platform, useWindowDimensions, type LayoutChangeEvent } from "react-native";
import { useSharedValue, type SharedValue } from "react-native-reanimated";
import { useReducedMotion } from "@virtari-packages/native-core";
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

/** The space a modal can use, less the keyboard. It measures what the keyboard covers, so a window that already resized is not shrunk twice. */
export function useModalArea(active: boolean): ModalArea {
  const window = useWindowDimensions();
  const reduced = useReducedMotion();
  const ref = useRef<ViewRef | null>(null);
  const [box, setBox] = useState<{ width: number; height: number; bottom: number } | null>(null);
  const [keys, setKeys] = useState<{ top: number; duration: number } | null>(null);
  const keyboardInset = useSharedValue(0);

  const onLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setBox({ width, height, bottom: height });
    ref.current?.measureInWindow((_x, y) => setBox({ width, height, bottom: (y || 0) + height }));
  }, []);

  useEffect(() => {
    if (!active) { setKeys(null); return; }
    if (Platform.OS === "web") {
      const view = globalThis.window?.visualViewport;
      if (!view) return;
      const read = () => {
        const top = view.offsetTop + view.height;
        setKeys(globalThis.window.innerHeight - top > 80 ? { top, duration: 150 } : null);
      };
      read();
      view.addEventListener("resize", read);
      return () => view.removeEventListener("resize", read);
    }
    const ios = Platform.OS === "ios";
    const now = Keyboard.metrics?.();
    if (now?.height) setKeys({ top: now.screenY, duration: 0 });
    const shown = Keyboard.addListener(ios ? "keyboardWillShow" : "keyboardDidShow", ({ endCoordinates, duration }) => setKeys({ top: endCoordinates.screenY, duration: duration || 180 }));
    const hidden = Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => setKeys(null));
    return () => { shown?.remove?.(); hidden?.remove?.(); };
  }, [active]);

  const width = box?.width || window.width, height = box?.height || window.height;
  const keyboard = keys ? Math.max(0, Math.min((box?.bottom ?? height) - keys.top, height)) : 0;
  const duration = keys?.duration ?? 200;
  useEffect(() => {
    keyboardInset.value = reduced ? keyboard : fadeTo(keyboard, duration, "ios");
  // The duration belongs to the change it came with.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [keyboard, reduced, keyboardInset]);

  return { ref, onLayout, width, height, keyboard, keyboardInset };
}
