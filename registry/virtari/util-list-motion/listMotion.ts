import { prefersReducedMotion } from "./spring";

export interface ListMotionOptions {
  /** The rows that may move, in order. */
  items: () => HTMLElement[];
  /** Holds the rows, and grows or shrinks with them. */
  container: HTMLElement;
  /** Puts a copy of a removed row back where it stood, out of the layout and lying on the container. */
  ghost: (item: HTMLElement, box: { top: number; width: number }) => HTMLElement;
}

type Easing = { duration: number; easing: string };

/** More new rows than this at once is a page of data, not an insertion. */
const MAX_ENTERING = 12;

function spring(node: HTMLElement, name: string, duration: number): Easing {
  const easing = getComputedStyle(node).getPropertyValue(`--vds-spring-${name}`).trim();
  // Without linear() support, the same time on a plain curve.
  const supported = easing && CSS.supports("transition-timing-function", easing);
  return { duration, easing: supported ? easing : "cubic-bezier(0.22, 1, 0.36, 1)" };
}

const shift = (item: HTMLElement) => parseFloat(getComputedStyle(item).translate.split(" ")[1] ?? "") || 0;

/**
 * Moves the rows of a list when some are added, removed or reordered. The page is
 * already in its new state when this runs; rows are only shown travelling there
 * from where they were. Returns the cleanup.
 */
export function bindListMotion(list: HTMLElement, { items, container, ghost }: ListMotionOptions): () => void {
  if (typeof MutationObserver === "undefined" || typeof container.animate !== "function") return () => {};
  let tops = new Map<HTMLElement, number>();
  let width = 0;
  let height = 0;
  let resizing: Animation | null = null;
  const moving = new Map<HTMLElement, Animation>();

  const measure = () => {
    tops = new Map(items().map((item) => [item, item.offsetTop]));
    width = list.offsetWidth;
    if (!resizing) height = container.offsetHeight;
  };

  const mutations = new MutationObserver((records) => {
    const before = tops;
    const removed = [...before.keys()].filter((item) => !item.isConnected);
    const now = items();
    const added = now.filter((item) => !before.has(item));
    const from = resizing ? container.getBoundingClientRect().height : height;
    resizing?.cancel();
    resizing = null;
    const oldWidth = width;
    measure();
    if (records.length === 0 || prefersReducedMotion(list)) return;
    // Nothing stayed: another page or another query, not a change to this list.
    if (before.size > 0 && removed.length === before.size) return;

    const travel = spring(container, "settle", 350);
    if (Math.abs(from - height) > 1) {
      resizing = container.animate([{ blockSize: `${from}px` }, { blockSize: `${height}px` }], travel);
      resizing.onfinish = () => {
        resizing = null;
        measure();
      };
    }

    for (const item of now) {
      const was = before.get(item);
      if (was === undefined) continue;
      const distance = was + (moving.has(item) ? shift(item) : 0) - tops.get(item)!;
      moving.get(item)?.cancel();
      moving.delete(item);
      if (Math.abs(distance) < 1) continue;
      const animation = item.animate([{ translate: `0 ${distance}px` }, { translate: "0 0" }], travel);
      moving.set(item, animation);
      animation.onfinish = () => moving.delete(item);
    }

    if (added.length <= MAX_ENTERING) {
      for (const item of added) {
        item.animate([{ opacity: 0 }, { opacity: 1 }], { duration: 240, easing: "ease-out" });
        item.animate([{ translate: "0 -8px" }, { translate: "0 0" }], travel);
      }
    }

    for (const item of removed) {
      const copy = ghost(item, { top: before.get(item)!, width: oldWidth });
      copy.setAttribute("aria-hidden", "true");
      copy.setAttribute("inert", "");
      copy.style.pointerEvents = "none";
      // A copied radio button would switch off the one that is still in use.
      for (const node of [copy, ...copy.querySelectorAll("[id], [name]")]) {
        node.removeAttribute("id");
        node.removeAttribute("name");
      }
      container.append(copy);
      copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 150, easing: "ease-out" }).onfinish = () => copy.remove();
    }
  });

  // Rows also change size on their own (a wrapped word, a wider window).
  const sizes = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(measure);
  measure();
  mutations.observe(list, { childList: true });
  sizes?.observe(list);
  return () => {
    mutations.disconnect();
    sizes?.disconnect();
    resizing?.cancel();
    for (const animation of moving.values()) animation.cancel();
  };
}
