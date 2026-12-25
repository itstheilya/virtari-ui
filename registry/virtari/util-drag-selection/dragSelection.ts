/*
 * A held pointer drags the selection between items. It follows the pointer and
 * lands on the nearest enabled item, which is then chosen as a click would
 * choose it, so the item's own handlers, form value and navigation run. A
 * plain click and the keyboard never come through here.
 *
 * While it lasts the host carries `data-held` (the selection is pressed) and
 * `data-dragging` (it moves), and the item under it `data-drag-over`.
 *
 * A finger drags where the host says so with `data-touch-drag`: from the
 * selected item only, or, with the value `all`, from anywhere on a row that
 * does not scroll itself. The stylesheet gives the same parts their
 * `touch-action`, or the browser takes the touch away for a scroll.
 */
import { animateFrames, rubberBand } from "./spring";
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
  /** Choose an item. Focuses and clicks it by default. */
  choose?: (item: HTMLElement) => void;
  /** How far it can be pulled past the first and last item (px). */
  give: number;
}

/** The pointer moves this far before a press becomes a drag. A finger wavers more than a mouse. */
const SLOP = 4;
const TOUCH_SLOP = 8;
/** A touch that has moved less than this (px) has no speed worth coasting on: it was all but a tap. */
const TOUCH_COAST_FROM = 20;
/** A finger resting on another item this long (ms) calls the selection over, as a drag would. */
const TOUCH_REST = 140;
/** Let go this far off the row, the drag is called off. */
const ESCAPE = 64;
/** A flick coasts on for this long (s), one item at most. */
const COAST = 0.12;
/** Its speed is read over this much of the end of the drag (ms). */
const RECENT = 80;
/** Held this near the edge of a row that scrolls (px), the row moves on, this fast (px/s). */
const EDGE = 32;
const SCROLL = 720;

const isOff = (el: HTMLElement) => el.matches(":disabled, [aria-disabled='true'], [data-disabled]");

const click = (item: HTMLElement) => {
  item.focus({ preventScroll: true });
  item.click();
};

export function dragSelection(host: HTMLElement, travel: Travel, options: DragSelectionOptions): () => void {
  let press: { id: number; item: HTMLElement; start: number; from: number; touch: boolean; dragged: boolean } | null = null;
  /** Where the pointer is along the row, and where the selection is taken. */
  let pointer = 0;
  let at = 0;
  let trail: { t: number; p: number }[] = [];
  let over: HTMLElement | null = null;
  let swallow = false;
  let halt: (() => void) | null = null;
  let resting = 0;

  const along = (e: PointerEvent) => (options.vertical() ? e.clientY : e.clientX);
  const scrolled = () => (options.vertical() ? host.scrollTop : host.scrollLeft);
  const span = (item: HTMLElement) => {
    const box = options.boxOf(item);
    const [low, size] = options.vertical() ? [box.y, box.h] : [box.x, box.w];
    return { item, low, high: low + size, centre: low + size / 2 };
  };
  /** The enabled items from left to right (or top to bottom), whichever way the text runs. */
  const places = () => options.items().filter((el) => !isOff(el)).map(span).sort((a, b) => a.centre - b.centre);
  const nearest = (spans: ReturnType<typeof places>, point: number) => {
    const away = (s: (typeof spans)[number]) => Math.max(s.low - point, point - s.high, 0);
    return spans.reduce((best, s) => (away(s) < away(best) ? s : best));
  };
  const mark = (item: HTMLElement | null) => {
    if (item === over) return;
    over?.removeAttribute("data-drag-over");
    item?.setAttribute("data-drag-over", "");
    over = item;
  };

  const end = () => {
    press = null;
    clearTimeout(resting);
    trail = [];
    mark(null);
    halt?.();
    halt = null;
    host.removeAttribute("data-dragging");
    host.removeAttribute("data-held");
    travel.lift(false);
    host.removeEventListener("scroll", follow);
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

  /** The enabled item nearest to a pointer that is on none. */
  const beside = (e: PointerEvent) => {
    const r = host.getBoundingClientRect();
    const point = options.vertical() ? e.clientY - r.top - host.clientTop : e.clientX - r.left - host.clientLeft;
    const spans = places();
    return spans.length ? nearest(spans, point + scrolled()).item : undefined;
  };
  const down = (e: PointerEvent) => {
    swallow = false;
    if (press || e.button !== 0 || !(e.target instanceof Element)) return;
    const touch = e.pointerType === "touch";
    const anywhere = host.getAttribute("data-touch-drag") === "all";
    pointer = along(e);
    let item = options.items().find((el) => el.contains(e.target as Element));
    // A fingertip is wider than the gap between two items.
    if (!item && touch && anywhere) item = beside(e);
    const selected = options.selected();
    if (!item || !selected || isOff(item)) return;
    // On a row that scrolls, a finger off the selection may be scrolling it.
    if (touch && !anywhere && (item !== selected || !host.hasAttribute("data-touch-drag"))) return;
    // Measured in the row, so it holds while the row scrolls.
    press = { id: e.pointerId, item, start: pointer + scrolled(), from: span(item).centre, touch, dragged: false };
    if (item === selected) {
      host.setAttribute("data-held", "");
      travel.lift(true);
    } else if (touch) {
      resting = window.setTimeout(() => {
        begin();
        follow();
      }, TOUCH_REST);
    }
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", cancel);
    window.addEventListener("blur", cancel);
    window.addEventListener("keydown", key, true);
  };
  const follow = () => {
    const spans = places();
    const first = spans[0];
    const last = spans[spans.length - 1];
    if (!press || !first || !last) return;
    const wanted = press.from + pointer + scrolled() - press.start;
    at = Math.min(last.centre, Math.max(first.centre, wanted));
    mark(nearest(spans, at).item);
    travel.follow(options.boxOf(over!), at + rubberBand(wanted - at, options.give), options.vertical());
  };
  /** Near the edge of a row that scrolls, the rest of the row comes to the pointer. */
  const scrollOn = () => {
    halt ??= animateFrames((dt) => {
      const vertical = options.vertical();
      const items = options.items().map((el) => el.getBoundingClientRect());
      const r = host.getBoundingClientRect();
      const [low, high] = vertical ? [r.top, r.bottom] : [r.left, r.right];
      const before = low - Math.min(...items.map((b) => (vertical ? b.top : b.left)));
      const after = Math.max(...items.map((b) => (vertical ? b.bottom : b.right))) - high;
      const pull = Math.max(-1, Math.min(1, (Math.max(0, pointer - high + EDGE) - Math.max(0, low + EDGE - pointer)) / EDGE));
      const room = pull > 0 ? after : before;
      if (!pull || room < 1) {
        halt = null;
        return false;
      }
      const by = Math.sign(pull) * Math.min(room, Math.max(1, Math.abs(pull) * SCROLL * dt));
      host.scrollBy({ [vertical ? "top" : "left"]: by, behavior: "instant" });
      return true;
    });
  };
  const begin = () => {
    if (!press || press.dragged) return;
    clearTimeout(resting);
    press.dragged = true;
    host.setAttribute("data-held", "");
    host.setAttribute("data-dragging", "");
    host.addEventListener("scroll", follow);
    travel.lift(true);
  };
  const move = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    pointer = along(e);
    if (!press.dragged) {
      if (Math.abs(pointer + scrolled() - press.start) < (press.touch ? TOUCH_SLOP : SLOP)) return;
      begin();
    }
    trail.push({ t: e.timeStamp, p: pointer });
    while (trail.length > 2 && e.timeStamp - trail[0]!.t > RECENT) trail.shift();
    follow();
    scrollOn();
  };
  /** px/s at the end of the drag; none if the pointer had already stopped. */
  const speed = (now: number) => {
    const a = trail[0];
    const b = trail[trail.length - 1];
    if (!a || !b || b.t - a.t < 8 || now - b.t > RECENT) return 0;
    return ((b.p - a.p) / (b.t - a.t)) * 1000;
  };
  const up = (e: PointerEvent) => {
    if (!press || e.pointerId !== press.id) return;
    const { item, dragged, touch, start } = press;
    if (!dragged) return end();
    const r = host.getBoundingClientRect();
    const off = options.vertical()
      ? Math.max(r.left - e.clientX, e.clientX - r.right)
      : Math.max(r.top - e.clientY, e.clientY - r.bottom);
    let target: HTMLElement | null = null;
    if (off <= ESCAPE) {
      const spans = places();
      const coast = touch && Math.abs(pointer + scrolled() - start) < TOUCH_COAST_FROM ? 0 : speed(e.timeStamp) * COAST;
      const here = spans.findIndex((s) => s.item === over);
      const there = spans.indexOf(nearest(spans, at + coast));
      target = spans[here + Math.sign(there - here)]?.item ?? null;
    }
    end();
    // Let go inside the item it began on, the browser clicks it by itself. Not
    // after a finger has moved: there it is chosen here, and a late click dropped.
    const native = !touch && target === item && item.contains(document.elementFromPoint(e.clientX, e.clientY));
    if (!native) {
      swallow = true;
      if (target && target !== options.selected()) (options.choose ?? click)(target);
    }
    // A frame later the new value is in, or the consumer has kept the old one.
    requestAnimationFrame(options.settle);
  };
  const quiet = (e: MouseEvent) => {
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
  host.addEventListener("click", quiet, true);
  host.addEventListener("dragstart", dragstart);
  return () => {
    end();
    host.removeEventListener("pointerdown", down);
    host.removeEventListener("click", quiet, true);
    host.removeEventListener("dragstart", dragstart);
  };
}
