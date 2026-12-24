import { useEffect } from "react";
import { Platform } from "react-native";
import { useEvent, type ViewRef } from "@virtari-packages/native-utils";

/**
 * Browsers only. They start their own scroll before a gesture can claim the touch,
 * and report a click on whatever a drag ended on. Both are settled here.
 */
export function useBrowserDrag(node: ViewRef | null, active: boolean, takes: (dx: number, dy: number) => boolean, dragged: () => boolean) {
  const wants = useEvent(takes), wasDragged = useEvent(dragged);
  useEffect(() => {
    const element = node as unknown as HTMLElement | null;
    if (Platform.OS !== "web" || !active || !element?.addEventListener) return;
    let from: Touch | null = null;
    let claimed: boolean | null = null;
    const start = (event: TouchEvent) => { from = event.touches[0] ?? null; claimed = null; };
    const move = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch || !from) return;
      if (claimed === null) {
        const dx = touch.clientX - from.clientX, dy = touch.clientY - from.clientY;
        if (!dx && !dy) return;
        claimed = !!wants(dx, dy);
      }
      if (claimed && event.cancelable) event.preventDefault();
    };
    const click = (event: MouseEvent) => {
      if (!wasDragged()) return;
      event.preventDefault();
      event.stopPropagation();
    };
    element.addEventListener("touchstart", start, { passive: true });
    element.addEventListener("touchmove", move, { passive: false });
    element.addEventListener("click", click, true);
    return () => {
      element.removeEventListener("touchstart", start);
      element.removeEventListener("touchmove", move);
      element.removeEventListener("click", click, true);
    };
  }, [node, active, wants, wasDragged]);
}
