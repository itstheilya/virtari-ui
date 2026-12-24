/*
 * A held pointer drags the selection between items. It follows the pointer and
 * lands on the nearest enabled item, which is then clicked, so the item's own
 * handlers, form value and navigation run as for any click. A plain click and
 * the keyboard never come through here.
 */
import { rubberBand } from "./spring";
import type { Travel, TravelBox } from "./travel";

export interface DragSelectionOptions {
  /** Every item, disabled ones included, in order. */
  items: () => HTMLElement[];
  selected: () => HTMLElement | null;
  /** Where the selection rests on an item. */
  boxOf: (item: HTMLElement) => TravelBox;
  vertical: () => boolean;
  /** Put the selection back on the selected item. */
  settle: () => void;
  /** How far it can be pulled past the first and last item (px). */
  give: number;
}

/** The pointer moves this far before a press becomes a drag. */
const SLOP = 4;
/** Let go this far off the row, the drag is called off. */
const ESCAPE = 64;

const isOff = (el: HTMLElement) => el.matches(":disabled, [aria-disabled='true'], [data-disabled]");

export function dragSelection(host: HTMLElement, travel: Travel, options: DragSelectionOptions): () => void {
  let press: { id: number; x: number; y: number; item: HTMLElement; from: number; dragged: boolean } | null = null;
  let over: HTMLElement | null = null;
  let swallow = false;

  const nearest = (e: PointerEvent) => {
    const vertical = options.vertical();
    let best: HTMLElement | null = null;
    let least = Infinity;
    for (const item of options.items()) {
      if (isOff(item)) continue;
      const r = item.getBoundingClientRect();
      const way = vertical ? Math.max(r.top - e.clientY, e.clientY - r.bottom, 0) : Math.max(r.left - e.clientX, e.clientX - r.right, 0);
      if (way < least) [best, least] = [item, way];
    }
    return best;
  };
  const end = () => {
    press = over = null;
    host.removeAttribute("data-dragging");
    travel.lift(false);
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", cancel);
    window.removeEventListener("blur", cancel);
    window.removeEventListener("keydown", key, true);
  };
  const cancel = (e?: Event) => {
    if (press && e instanceof PointerEvent && e.pointerId !== press.id) return;
    const dragged = press?.dragged;
    end();
    if (dragged) options.settle();
  };
  const key = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !press?.dragged) return;
    e.stopPropagation();
    swallow = true;
    cancel();
  };

  const down = (e: PointerEvent) => {
    swallow = false;
    if (press || e.button !== 0 || !(e.target instanceof Element)) return;
    const item = options.items().find((el) => el.contains(e.target as Element));
    const selected = options.selected();
    if (!item || !selected || isOff(item)) return;
    // A finger drags only what it lands on: elsewhere the touch may be a scroll.
    if (e.pointerType === "touch" && (item !== selected || !host.hasAttribute("data-touch-drag"))) return;
    const box = options.boxOf(item);
    press = {
      id: e.pointerId,
      x: e.clientX,
      y: e.clientY,
      item,
      from: options.vertical() ? box.y + box.h / 2 : box.x + box.w / 2,
      dragged: false,
    };
    if (item === selected) travel.lift(true);
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", key, true);
  };
  const move = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    const vertical = options.vertical();
    const way = vertical ? e.clientY - press.y : e.clientX - press.x;
    if (!press.dragged) {
      if (Math.abs(way) < SLOP) return;
      press.dragged = true;
      host.setAttribute("data-dragging", "");
      travel.lift(true);
    }
    over = nearest(e) ?? press.item;
    const box = options.boxOf(over);
    const ends = options.items().filter((el) => !isOff(el)).map(options.boxOf).map((b) => (vertical ? b.y + b.h / 2 : b.x + b.w / 2));
    const low = Math.min(...ends);
    const high = Math.max(...ends);
    const at = press.from + way;
    const kept = Math.min(high, Math.max(low, at));
    travel.follow(box, kept + rubberBand(at - kept, options.give), vertical);
  };
  const up = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    const { item, dragged } = press;
    if (!dragged) return end();
    const r = host.getBoundingClientRect();
    const off = options.vertical()
      ? Math.max(r.left - e.clientX, e.clientX - r.right)
      : Math.max(r.top - e.clientY, e.clientY - r.bottom);
    const target = off > ESCAPE ? null : over;
    end();
    // Let go inside the item it began on, the browser clicks it by itself.
    const native = target === item && item.contains(document.elementFromPoint(e.clientX, e.clientY));
    if (!native) {
      swallow = true;
      if (target && target !== options.selected()) {
        target.focus({ preventScroll: true });
        target.click();
      }
    }
    // A frame later the new value is in, or the consumer has kept the old one.
    requestAnimationFrame(options.settle);
  };
  const click = (e: MouseEvent) => {
    if (!swallow || !e.isTrusted || e.detail === 0) return;
    swallow = false;
    e.preventDefault();
    e.stopPropagation();
  };
  // Links would otherwise start a native drag, which ends the pointer.
  const dragstart = (e: DragEvent) => {
    if (press) e.preventDefault();
  };

  host.addEventListener("pointerdown", down);
  host.addEventListener("click", click, true);
  host.addEventListener("dragstart", dragstart);
  return () => {
    end();
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("click", click, true);
    host.removeEventListener("dragstart", dragstart);
  };
}
