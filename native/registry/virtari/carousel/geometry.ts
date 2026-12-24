export interface Track { count: number; step: number; maxOffset: number; maxIndex: number; loop: boolean }

export const wrap = (value: number, length: number) => {
  "worklet";
  return length > 0 ? ((value % length) + length) % length : 0;
};

export function measureTrack({ room, count, perView, gap, centered, loop }: { room: number; count: number; perView: number; gap: number; centered: boolean; loop: boolean }) {
  const size = Math.max(0, (room - gap * (Math.ceil(perView) - 1)) / perView);
  const step = size + gap;
  const looped = loop && count > perView;
  const maxOffset = centered || looped ? (count - 1) * step : Math.max(0, count * step - gap - room);
  const maxIndex = centered || looped ? Math.max(0, count - 1) : room ? Math.max(0, Math.ceil(maxOffset / step - 0.001)) : Math.max(0, Math.ceil(count - perView));
  return { size, inset: centered ? (room - size) / 2 : 0, track: { count, step, maxOffset, maxIndex, loop: looped } satisfies Track };
}

/** Where slide `index` rests. In a loop the index has no end. */
export const restOf = (index: number, track: Track) => {
  "worklet";
  return track.loop ? index * track.step : Math.min(index * track.step, track.maxOffset);
};

/** Position in slides, 0 to `maxIndex`, or below `count` in a loop. The last stretch of a track may be shorter than a slide. */
export function progressOf(offset: number, track: Track) {
  "worklet";
  if (!track.step) return 0;
  if (track.loop) return wrap(offset / track.step, track.count);
  const before = Math.max(0, track.maxIndex - 1) * track.step;
  const at = offset > before && track.maxOffset > before ? track.maxIndex - 1 + (offset - before) / (track.maxOffset - before) : offset / track.step;
  return Math.min(track.maxIndex, Math.max(0, at));
}

/** The slide a released track goes to. `from` is where the finger picked it up. */
export function landing({ offset, from, velocity, track, reach, flick, commit, thrown }: {
  offset: number; from: number; velocity: number; track: Track; reach: number; flick: number; commit: number; thrown: number;
}) {
  "worklet";
  const start = Math.round(from / track.step);
  const moved = (offset - from) / track.step;
  const way = Math.sign(moved);
  let index = start;
  if (Math.abs(velocity) > flick) index = Math.sign(velocity) === way ? start + way : start;
  else if (Math.abs(moved) > commit) index = start + way;
  if (reach > 1) {
    const far = Math.round((offset + velocity * thrown) / track.step);
    if (Math.abs(far - start) > Math.abs(index - start)) index = far;
  }
  index = Math.max(start - reach, Math.min(start + reach, index));
  return track.loop ? index : Math.max(0, Math.min(track.maxIndex, index));
}
