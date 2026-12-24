export type DrawerSnapBehavior = "staged" | "closest";

/** Lets go carry on for this many milliseconds before choosing where to land. */
const PROJECTION = 220;

export interface SettleInput {
  /** Visible length now, in points. */
  size: number;
  /** Snap it was picked up from. */
  start: number;
  /** Points per millisecond, positive while opening. */
  velocity: number;
  /** Visible lengths, smallest first. */
  snaps: readonly number[];
  behavior: DrawerSnapBehavior;
  closeThreshold: number;
  velocityThreshold: number;
  dismissible: boolean;
}

/** Index of the snap a released drawer lands on, or -1 to close. */
export function pickSnap({ size, start, velocity, snaps, behavior, closeThreshold, velocityThreshold, dismissible }: SettleInput): number {
  "worklet";
  const last = snaps.length - 1, first = snaps[0]!;
  const fast = Math.abs(velocity) >= velocityThreshold;
  const projected = size + velocity * PROJECTION;

  if (projected < first) {
    // One flick from a taller stage stops at the lowest one. The next flick closes.
    if (behavior === "staged" && start > 0 && size > first) return 0;
    return dismissible && (projected <= first * closeThreshold || (fast && velocity < 0)) ? -1 : 0;
  }

  let near = 0;
  for (let i = 1; i <= last; i++) if (Math.abs(snaps[i]! - projected) < Math.abs(snaps[near]! - projected)) near = i;
  if (behavior === "closest") return near;

  const moved = projected - snaps[start]!;
  if (Math.abs(moved) <= 14) return start;
  const next = Math.max(0, Math.min(start + (moved > 0 ? 1 : -1), last));
  if (next === start) return start;
  const gap = Math.abs(snaps[next]! - snaps[start]!);
  if (!fast && Math.abs(moved) < Math.max(24, gap * 0.28)) return start;
  return near === start || Math.abs(moved) < gap * 0.86 ? next : near;
}

/** A value up to 1 is a share of the full size, a larger one is points. Sorted, without duplicates. */
export function resolveSnaps(points: readonly number[] | undefined, full: number): Array<{ value: number; size: number }> {
  if (!(full > 0)) return [];
  const all = (points?.length ? points : [1]).map((value) => ({ value, size: Math.max(1, Math.min(value <= 1 ? value * full : value, full)) }));
  all.sort((a, b) => a.size - b.size);
  return all.filter((entry, i) => i === 0 || entry.size - all[i - 1]!.size > 1);
}
