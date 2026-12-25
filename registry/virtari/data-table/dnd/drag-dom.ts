import { prefersReducedMotion } from "../../../lib/utils/spring";

import type { DropEdge } from "../utils/reorder";

/* The drop line, the lifted look and the landing glow are attributes written
 * straight to the elements. A drag therefore renders no row, however long the
 * table is. */

export interface DropTarget {
  element: HTMLElement;
  id?: string;
  edge: DropEdge;
  lane?: string;
  /** The place is next to the element on its line, not above or below it. */
  beside?: boolean;
}

const COLUMN_CELL =
  ".vds-data-table-header-cell, .vds-data-table-cell, .vds-data-table-footer-cell";
const ITEM = "[data-row-id]";

export function columnCells(root: HTMLElement, id: string): HTMLElement[] {
  return [...root.querySelectorAll<HTMLElement>(`[data-column-id="${CSS.escape(id)}"]`)].filter(
    (cell) => cell.matches(COLUMN_CELL),
  );
}

export function rowElement(root: HTMLElement, id: string): HTMLElement | null {
  return root.querySelector<HTMLElement>(`[data-row-id="${CSS.escape(id)}"]`);
}

/** The column whose place the pointer asks for. */
export function locateColumn(
  root: HTMLElement,
  peers: ReadonlySet<string>,
  x: number,
): DropTarget | undefined {
  const rtl = getComputedStyle(root).direction === "rtl";
  let best: DropTarget | undefined;
  let distance = Infinity;
  for (const cell of root.querySelectorAll<HTMLElement>(".vds-data-table-header-cell")) {
    const id = cell.dataset.columnId;
    if (!id || !peers.has(id)) continue;
    const { left, right, width } = cell.getBoundingClientRect();
    if (!width) continue;
    const away = x < left ? left - x : x > right ? x - right : 0;
    if (away >= distance) continue;
    distance = away;
    best = { element: cell, id, edge: x < left + width / 2 !== rtl ? "before" : "after" };
  }
  return best;
}

/** The row, card or lane under the pointer, or the nearest one. */
export function locateRow(root: HTMLElement, x: number, y: number): DropTarget | undefined {
  const lanes = [...root.querySelectorAll<HTMLElement>("[data-lane]")];
  let scope: HTMLElement = root;
  let lane: HTMLElement | undefined;
  if (lanes.length > 0) {
    let distance = Infinity;
    for (const candidate of lanes) {
      const { left, right } = candidate.getBoundingClientRect();
      const away = x < left ? left - x : x > right ? x - right : 0;
      if (away < distance) {
        distance = away;
        lane = candidate;
      }
    }
    scope = lane!;
  }
  const list = scope.matches("[data-drop-axis]")
    ? scope
    : scope.querySelector<HTMLElement>("[data-drop-axis]");
  const items = [...scope.querySelectorAll<HTMLElement>(ITEM)];
  /* A grid that is one card wide reads from top to bottom, like a list. */
  const inline =
    list?.dataset.dropAxis === "inline" &&
    items.length > 1 &&
    items[1].offsetTop < items[0].offsetTop + items[0].offsetHeight;
  const rtl = inline && getComputedStyle(root).direction === "rtl";
  let best: DropTarget | undefined;
  let distance = Infinity;
  for (const item of items) {
    const { left, right, top, bottom, width, height } = item.getBoundingClientRect();
    if (!height) continue;
    const dy = y < top ? top - y : y > bottom ? y - bottom : 0;
    const dx = !inline ? 0 : x < left ? left - x : x > right ? x - right : 0;
    /* In a grid the line under the pointer comes first, then the nearest card. */
    const away = dy * 10 + dx;
    if (away >= distance) continue;
    distance = away;
    best = {
      element: item,
      id: item.dataset.rowId,
      edge: (inline ? x < left + width / 2 !== rtl : y < top + height / 2) ? "before" : "after",
      beside: inline,
    };
  }
  if (lane) {
    return best
      ? { ...best, lane: lane.dataset.lane }
      : { element: lane, edge: "after", lane: lane.dataset.lane };
  }
  return best;
}

/** Slide the parts of the table from where they were to where a change puts them. */
export function captureMotion(root: HTMLElement, elements: () => HTMLElement[]): () => void {
  const before = elements();
  /* Past this many the movement costs more than it explains. */
  if (before.length > 400 || prefersReducedMotion(root)) return () => {};
  const keyOf = (element: HTMLElement) =>
    `${element.closest("thead") ? "header" : element.closest<HTMLElement>(ITEM)?.dataset.rowId}|${element.dataset.columnId}`;
  const places = new Map(before.map((element) => [keyOf(element), element.getBoundingClientRect()]));
  return () => {
    const style = getComputedStyle(root);
    const spring = style.getPropertyValue("--vds-spring-settle").trim();
    const easing =
      spring && CSS.supports("transition-timing-function", spring)
        ? spring
        : "cubic-bezier(0.22, 1, 0.36, 1)";
    const moves: [HTMLElement, number, number][] = [];
    for (const element of elements()) {
      const from = places.get(keyOf(element));
      if (!from) continue;
      const to = element.getBoundingClientRect();
      const x = from.left - to.left;
      const y = from.top - to.top;
      if (Math.abs(x) >= 1 || Math.abs(y) >= 1) moves.push([element, x, y]);
    }
    for (const [element, x, y] of moves) {
      element.animate([{ translate: `${x}px ${y}px` }, { translate: "0 0" }], {
        duration: 350,
        easing,
      });
    }
  };
}
