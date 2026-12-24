import { useEffect, type RefObject } from "react";

interface UseCarouselSwipeOptions {
  enabled: boolean;
  activeIndex: number;
  slideCount: number;
  threshold: number;
  onCommit: (direction: "next" | "prev") => boolean;
  /** The panel in view while dragging: 1.5 is halfway from the second to the third. */
  onDrag: (position: number) => void;
  onRelease: () => void;
}

/**
 * Drag/swipe a carousel track with pointer (touch + mouse for trackpads /
 * drag-capable desktops). Rubber-bands at the ends, commits past threshold.
 *
 * The track is translated by `translateX(-activeIndex * 100%)` via React
 * state; this hook only applies an *inline* transform during a drag to
 * temporarily override that, then clears it on release so React's transform
 * (with CSS transition) animates to the final position.
 */
export function useCarouselSwipe(
  containerRef: RefObject<HTMLDivElement | null>,
  trackRef: RefObject<HTMLDivElement | null>,
  {
    enabled,
    activeIndex,
    slideCount,
    threshold,
    onCommit,
    onDrag,
    onRelease,
  }: UseCarouselSwipeOptions,
) {
  useEffect(() => {
    const container = containerRef.current;
    const track = trackRef.current;
    if (!container || !track || !enabled || slideCount <= 1) return;

    let startX = 0;
    let startY = 0;
    let dragging = false;
    let axis: null | "x" | "y" = null;
    let pointerId = -1;

    /** From one panel to the next. */
    const stride = () =>
      container.getBoundingClientRect().width +
      (parseFloat(getComputedStyle(track).columnGap) || 0);
    const rtlSign = () =>
      getComputedStyle(container).direction === "rtl" ? -1 : 1;

    const clearDrag = () => {
      track.style.transition = "";
      track.style.transform = "";
    };

    const onPointerDown = (e: PointerEvent) => {
      if (e.pointerType === "mouse" && e.button !== 0) return;
      const target = e.target as HTMLElement;
      if (
        target.closest(
          'button, a, input, textarea, select, [role="tab"], [role="tablist"], [contenteditable="true"]',
        )
      ) {
        return;
      }
      startX = e.clientX;
      startY = e.clientY;
      dragging = true;
      axis = null;
      pointerId = e.pointerId;
    };

    const onPointerMove = (e: PointerEvent) => {
      if (!dragging || e.pointerId !== pointerId) return;
      const dx = e.clientX - startX;
      const dy = e.clientY - startY;

      if (!axis) {
        if (Math.abs(dx) < 8 && Math.abs(dy) < 8) return;
        axis = Math.abs(dx) > Math.abs(dy) ? "x" : "y";
        if (axis === "y") {
          dragging = false;
          return;
        }
        track.style.transition = "none";
        container.setPointerCapture(e.pointerId);
      }

      if (axis === "x") {
        if (e.cancelable) e.preventDefault();
        const w = stride();
        const sign = rtlSign();
        /* In RTL the flex row lays slides out physically right-to-left, so
           bringing the Nth slide into the viewport requires a positive
           translateX instead of negative. The track CSS mirrors the same
           logic for the resting transform. */
        const baseline = -sign * activeIndex * w;

        /* Rubber-band at the edges. Semantics are logical: "before start"
           means dragging back toward the inline-start of the list, which is
           physically rightward in RTL. */
        const logicalDx = sign * dx;
        let effective = dx;
        const atStart = activeIndex === 0 && logicalDx > 0;
        const atEnd = activeIndex === slideCount - 1 && logicalDx < 0;
        if (atStart || atEnd) effective = dx * 0.25;

        track.style.transform = `translateX(${baseline + effective}px)`;
        onDrag(activeIndex - (sign * effective) / (w || 1));
      }
    };

    const onPointerUp = (e: PointerEvent) => {
      if (!dragging) {
        clearDrag();
        return;
      }
      if (e.pointerId !== pointerId) return;
      container.releasePointerCapture?.(e.pointerId);
      const dx = e.clientX - startX;
      dragging = false;

      if (axis === "x" && Math.abs(dx) > threshold) {
        const logicalDx = rtlSign() * dx;
        const dir = logicalDx < 0 ? "next" : "prev";
        /* Commit path: leave the inline `transform` in place (at the drag
           position) and only restore the default transition. Once React
           re-renders with the new activeIndex, a useEffect in TabsPanels
           clears the inline transform — CSS transform (driven by the
           updated --tabs-panels-tx variable) takes over and the CSS
           transition animates from the drag position to the new baseline
           in one continuous movement. */
        track.style.transition = "";
        axis = null;
        onCommit(dir);
        onRelease();
        // By then the new panel is in, or the change was turned down.
        requestAnimationFrame(clearDrag);
        return;
      }

      /* Below threshold → back to baseline. Clearing the inline styles lets
         the CSS `translateX(var(--tabs-panels-tx))` reassert the current
         baseline, and its own transition animates us there. */
      clearDrag();
      if (axis === "x") onRelease();
      axis = null;
    };

    const onPointerCancel = () => {
      if (axis === "x") onRelease();
      dragging = false;
      axis = null;
      clearDrag();
    };

    container.addEventListener("pointerdown", onPointerDown, { passive: true });
    container.addEventListener("pointermove", onPointerMove, { passive: false });
    container.addEventListener("pointerup", onPointerUp);
    container.addEventListener("pointercancel", onPointerCancel);

    return () => {
      container.removeEventListener("pointerdown", onPointerDown);
      container.removeEventListener("pointermove", onPointerMove);
      container.removeEventListener("pointerup", onPointerUp);
      container.removeEventListener("pointercancel", onPointerCancel);
      clearDrag();
    };
  }, [containerRef, trackRef, enabled, activeIndex, slideCount, threshold, onCommit, onDrag, onRelease]);
}
