import { useCallback, useEffect, useRef, type RefObject } from "react";
import { useSharedValue } from "react-native-reanimated";
import { useEvent, type ScrollViewRef, type TextInputRef } from "@virtari-packages/native-utils";
import { EDITOR } from "./Editor.tokens";
import type { DragState } from "./row-types";

export interface ScrollBox {
  /** Top and bottom of the caret's line, from the top of the window. */
  top: number;
  bottom: number;
  /** The part of the scroll view that can be seen: its top, and its bottom or the top of the keyboard and bar, whichever is higher. */
  viewTop: number;
  viewBottom: number;
  /** How far the scroll view is scrolled now. */
  offset: number;
}

/** Where to scroll so the caret's line is in view with some room around it, or null when it already is. */
export function scrollTarget({ top, bottom, viewTop, viewBottom, offset }: ScrollBox, margin: number = EDITOR.caretMargin): number | null {
  if (bottom + margin > viewBottom) return Math.max(0, offset + bottom + margin - viewBottom);
  if (top - margin < viewTop) return Math.max(0, offset + top - margin - viewTop);
  return null;
}

/**
 * Where the caret's line is inside an input, from what can be known without
 * asking the system: the end of the text is the last line, the start is the
 * first, and in between it is a share of the height.
 */
export function caretLine(height: number, lineHeight: number, offset: number, length: number): { top: number; bottom: number } {
  const lines = Math.max(1, Math.round(height / lineHeight));
  const line = length ? Math.min(lines - 1, Math.floor((offset / length) * lines)) : 0;
  return { top: line * lineHeight, bottom: Math.min(height, (line + 1) * lineHeight) };
}

type Measured = { x: number; y: number; width: number; height: number };
const measure = (node: { measureInWindow?: (done: (x: number, y: number, width: number, height: number) => void) => void } | null | undefined) =>
  new Promise<Measured | null>((resolve) => {
    if (!node?.measureInWindow) { resolve(null); return; }
    node.measureInWindow((x, y, width, height) => resolve(Number.isFinite(y) ? { x, y, width, height } : null));
  });

interface Scroller { view: ScrollViewRef; frame: Measured; offset: number; max: number }

/** Scrolling the editor asks for: keeping the caret above the keyboard and the bar, and moving the page while a block is dragged near an edge. */
export function useScrolling(scrollRef: RefObject<ScrollViewRef | null> | undefined, inset: number, windowHeight: number) {
  const read = useCallback(async (): Promise<Scroller | null> => {
    const view = scrollRef?.current;
    if (!view) return null;
    const inner = (view as unknown as { getInnerViewRef?: () => unknown }).getInnerViewRef?.() as Parameters<typeof measure>[0];
    const [frame, content] = await Promise.all([measure(view as never), measure(inner)]);
    if (!frame || !content) return null;
    return { view, frame, offset: frame.y - content.y, max: Math.max(0, content.height - frame.height) };
  }, [scrollRef]);

  /** Brings the caret of an input into view. */
  const reveal = useEvent(async (input: TextInputRef | undefined, lineHeight: number, offset: number, length: number) => {
    const [scroller, box] = await Promise.all([read(), measure(input as never)]);
    if (!scroller || !box) return;
    const line = caretLine(box.height, lineHeight, offset, length);
    const target = scrollTarget({
      top: box.y + line.top, bottom: box.y + line.bottom, viewTop: scroller.frame.y,
      viewBottom: Math.min(scroller.frame.y + scroller.frame.height, windowHeight - inset), offset: scroller.offset,
    });
    if (target !== null) scroller.view.scrollTo({ y: Math.min(target, scroller.max + inset), animated: true });
  });

  /** Brings a point of a view to the top of the scroll view: `y` is counted from the top of `node`. */
  const jump = useEvent(async (node: unknown, y: number) => {
    const [scroller, box] = await Promise.all([read(), measure(node as never)]);
    if (!scroller || !box) return;
    scroller.view.scrollTo({ y: Math.max(0, Math.min(scroller.max, scroller.offset + box.y + y - scroller.frame.y - EDITOR.caretMargin)), animated: true });
  });

  const from = useSharedValue(-1), to = useSharedValue(-1), y = useSharedValue(0), scrolled = useSharedValue(0), top = useSharedValue(-1), bottom = useSharedValue(-1);
  const rows = useSharedValue<Array<{ y: number; h: number }>>([]);
  const drag = useRef<DragState>({ from, to, y, scrolled, top, bottom, rows }).current;
  const moving = useRef<{ scroller: Scroller; frame: number } | null>(null);
  const stop = useCallback(() => { if (moving.current) cancelAnimationFrame(moving.current.frame); moving.current = null; }, []);
  useEffect(() => stop, [stop]);

  /** A drag began: learn where the scroll view is, so the grip knows its edges. */
  const dragStart = useEvent(() => {
    void read().then((scroller) => {
      top.value = scroller ? scroller.frame.y : -1;
      bottom.value = scroller ? Math.min(scroller.frame.y + scroller.frame.height, windowHeight - inset) : -1;
    });
  });
  /** The finger is near an edge (-1 top, 1 bottom) or left it (0). The page moves a little every frame while it stays. */
  const dragScroll = useEvent((direction: number) => {
    stop();
    if (!direction) return;
    void read().then((scroller) => {
      if (!scroller) return;
      const tick = () => {
        const next = Math.max(0, Math.min(scroller.max, scroller.offset + direction * EDITOR.dragSpeed));
        if (next === scroller.offset) { moving.current = null; return; }
        scrolled.value += next - scroller.offset;
        scroller.offset = next;
        scroller.view.scrollTo({ y: next, animated: false });
        moving.current = { scroller, frame: requestAnimationFrame(tick) };
      };
      moving.current = { scroller, frame: requestAnimationFrame(tick) };
    });
  });

  return { drag, reveal, jump, dragStart, dragScroll, stopDragScroll: stop };
}
