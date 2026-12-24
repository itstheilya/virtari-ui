export interface Item { span: number; start?: number }
export interface Place { span: number; before: number; after: number }

/**
 * Puts items on a grid of `cols` tracks in reading order. `before` and `after` are
 * empty tracks beside an item: they hold a `start` and push the next item to a new line.
 */
export function placeItems(items: readonly Item[], cols: number): Place[] {
  const places: Place[] = [];
  let used = 0;
  for (const item of items) {
    const start = item.start === undefined ? undefined : Math.min(Math.max(1, Math.round(item.start)), cols) - 1;
    const span = Math.min(Math.max(1, Math.round(item.span)), cols - (start ?? 0));
    const at = start ?? used;
    if (used > at || at + span > cols) {
      const last = places.at(-1);
      if (last) last.after = cols - used;
      used = 0;
    }
    const before = (start ?? used) - used;
    places.push({ span, before, after: 0 });
    used += before + span;
  }
  return places;
}

/** How many tracks of at least `min` fit, never more than there are items. */
export const fitTracks = (width: number, min: number, gap: number, items: number) =>
  Math.max(1, Math.min(items || 1, Math.floor((width + gap) / (min + gap))));
