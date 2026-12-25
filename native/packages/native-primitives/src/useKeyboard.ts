import { useEffect, useState } from "react";
import { Dimensions, Keyboard, Platform, useWindowDimensions, type KeyboardEvent } from "react-native";
import { usePortalOrigin } from "@virtari-packages/native-core";

export interface KeyboardPlace {
  /** Where the keyboard starts, from the top of the window. */
  top: number;
  /** Milliseconds it takes to get there. 0 when it is already there. */
  duration: number;
}

type Frame = Pick<KeyboardEvent["endCoordinates"], "screenY" | "width" | "height">;

/* On an iPad the keyboard can float or be split. It then covers no edge, so nothing should move for it. */
function docked(frame: Frame): boolean {
  if (!frame.height) return false;
  if (Platform.OS !== "ios") return true;
  const { width, height } = Dimensions.get("screen");
  const fills = (across: number, down: number) => frame.width >= across - 1 && frame.screenY + frame.height >= down - 1;
  // While the device turns, the frame can arrive before the screen size does. A floating keyboard fits neither way.
  return fills(width, height) || fills(height, width);
}


/** The docked on-screen keyboard while it is up, as soon as it starts to move. Null when there is none, or when it floats. */
export function useKeyboard(active = true): KeyboardPlace | null {
  const [place, setPlace] = useState<KeyboardPlace | null>(null);
  useEffect(() => {
    if (!active) { setPlace(null); return; }
    if (Platform.OS === "web") {
      const view = globalThis.window?.visualViewport;
      if (!view) return;
      const read = () => {
        const top = view.offsetTop + view.height;
        // A browser's own bars also change the size a little.
        setPlace(globalThis.window.innerHeight - top > 80 ? { top, duration: 150 } : null);
      };
      read();
      view.addEventListener("resize", read);
      view.addEventListener("scroll", read);
      return () => { view.removeEventListener("resize", read); view.removeEventListener("scroll", read); };
    }
    const ios = Platform.OS === "ios";
    const read = (frame: Frame | null | undefined, duration: number) => {
      const top = frame && docked(frame) && frame.screenY < Dimensions.get("screen").height ? frame.screenY : null;
      setPlace((now) => (top === null ? null : now?.top === top ? now : { top, duration }));
    };
    read(Keyboard.metrics?.(), 0);
    const subscriptions = [
      Keyboard.addListener(ios ? "keyboardWillChangeFrame" : "keyboardDidShow", ({ endCoordinates, duration }) => read(endCoordinates, duration || 180)),
      Keyboard.addListener(ios ? "keyboardWillHide" : "keyboardDidHide", () => setPlace(null)),
      // A turned device keeps its keyboard up, at another height.
      Dimensions.addEventListener("change", () => { const now = Keyboard.metrics?.(); if (now) read(now, 0); }),
    ];
    return () => subscriptions.forEach((subscription) => subscription?.remove?.());
  }, [active]);
  return active ? place : null;
}

/**
 * How many points of the layer overlays are drawn in the keyboard covers. It is
 * measured, so a window the system already made smaller does not shrink twice.
 */
export function useKeyboardInset(active = true): { inset: number; duration: number } {
  const place = useKeyboard(active);
  const origin = usePortalOrigin();
  const window = useWindowDimensions();
  const [inset, setInset] = useState(0);
  const top = place?.top;
  useEffect(() => {
    if (top === undefined) { setInset(0); return; }
    let current = true;
    const measure = () => void origin().then((host) => { if (current) setInset(host.height ? Math.max(0, Math.min(host.height, host.y + host.height - top)) : 0); });
    measure();
    // Android may make the window smaller a moment after it reports the keyboard.
    const again = setTimeout(measure, 120);
    return () => { current = false; clearTimeout(again); };
  }, [top, origin, window.width, window.height]);
  return { inset: place ? inset : 0, duration: place?.duration ?? 200 };
}
