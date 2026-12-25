import { GLIDE, MIN_SWIPE } from "./Toast.tokens";

export interface Swipe {
  /** Sideways, or along the edge the stack hangs from. */
  across: boolean;
  /** Points moved and points a second, signed. */
  moved: number;
  speed: number;
  /** The side edge the toast sits at: 1 right, -1 left, 0 in the middle. */
  toward: -1 | 0 | 1;
  /** 1 for a stack at the top, -1 at the bottom. */
  side: 1 | -1;
  threshold: number;
}

/** Whether the way a finger moves may send the toast off: sideways to the edge it sits at, or back to the edge it came from. */
export function swipeAllowed(across: boolean, way: number, toward: number, side: number): boolean {
  "worklet";
  return across ? way * toward >= 0 : way === -side;
}

/** Whether a released swipe dismisses. Where the toast would glide to decides, so a short flick counts like a long slow swipe. */
export function swipeDismisses({ across, moved, speed, toward, side, threshold }: Swipe): boolean {
  "worklet";
  const way = Math.sign(moved);
  if (!swipeAllowed(across, way, toward, side)) return false;
  const landing = Math.abs(moved) > MIN_SWIPE ? (moved + speed * GLIDE) * way : 0;
  return landing >= (across ? threshold : threshold / 2);
}
