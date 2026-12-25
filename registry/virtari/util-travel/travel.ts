/*
 * A selection that travels: it slides on a spring, lengthens with its own
 * speed and thins across it, then gathers as it lands.
 * Adapted from Liquid Glass UI (MIT), see THIRD_PARTY_NOTICES.md.
 */
import { SPRINGS, animateFrames, prefersReducedMotion, stepSpring, type Spring, type SpringConfig } from "./spring";

/** Physical px from the top left of the element that holds the selection. */
export type TravelBox = { x: number; y: number; w: number; h: number };
/** `box` is where the selection rests; the rest moves it from there, about its centre. */
export type TravelFrame = {
  box: TravelBox;
  dx: number;
  dy: number;
  sx: number;
  sy: number;
  /** False on the last frame, when it has come to rest. */
  moving: boolean;
};

export interface Travel {
  /** Rest on `box`. It is simply there when `animate` is false or nothing was shown before. */
  to(box: TravelBox, animate: boolean): void;
  /** Follow a held pointer: `box` gives the size, `at` the centre along the row (or column). */
  follow(box: TravelBox, at: number, vertical: boolean): void;
  /** Pressed, it rises by a few px. */
  lift(on: boolean): void;
  /** Its centre, where it is drawn now. */
  centre(): { x: number; y: number };
  hide(): void;
  stop(): void;
}

/** The furthest it lengthens (share of its size) and how soon speed (px/s) takes it there. */
const REACH = 0.24;
const PER_SPEED = 1 / 4200;
const SIZE = { omega: 25, zeta: 1 };
const FLEX = { omega: 26, zeta: 0.6 };
const LEAN = { omega: 26, zeta: 1 };
/** A neighbour is reached quickly; a far place takes a little longer and does not overshoot. */
const NEAR = SPRINGS.slide;
const FAR = { omega: 17, zeta: 0.96 };
const NEAR_PX = 140;
const FAR_PX = 640;

function springFor(distance: number): SpringConfig {
  const t = Math.min(1, Math.max(0, (distance - NEAR_PX) / (FAR_PX - NEAR_PX)));
  return { omega: NEAR.omega + (FAR.omega - NEAR.omega) * t, zeta: NEAR.zeta + (FAR.zeta - NEAR.zeta) * t };
}

/** Nothing left that an eye could see: within 0.1 px, and slow. */
const atRest = (s: Spring, target: number) => Math.abs(s.x - target) < 0.1 && Math.abs(s.v) < 4;

const spring = (x = 0): Spring => ({ x, v: 0 });

/** `within`: the element that holds the selection, so a `data-motion` around it is seen. */
export function createTravel(draw: (frame: TravelFrame) => void, liftBy: number | (() => number) = 0, within?: Element | null): Travel {
  const x = spring();
  const y = spring();
  const w = spring();
  const h = spring();
  const flex = spring();
  const lean = spring();
  const rise = spring();
  let box: TravelBox | null = null;
  let goal = { x: 0, y: 0 };
  let held = false;
  let raised = 0;
  let landing: SpringConfig = NEAR;
  let halt: (() => void) | null = null;

  const paint = (moving = false) => {
    if (!box) return;
    const sideways = Math.abs(x.v) >= Math.abs(y.v);
    const along = 1 + flex.x;
    const across = 1 / Math.sqrt(along);
    const sx = (w.x * (sideways ? along : across) + rise.x) / box.w;
    const sy = (h.x * (sideways ? across : along) + rise.x) / box.h;
    // It trails its own front: the extra length stays behind.
    const back = -lean.x * 0.4;
    draw({
      box,
      dx: x.x - (box.x + box.w / 2) + (sideways ? back * w.x : 0),
      dy: y.x - (box.y + box.h / 2) + (sideways ? 0 : back * h.x),
      sx,
      sy,
      moving,
    });
  };
  const run = () => {
    halt ??= animateFrames((dt) => {
      if (!box) return false;
      const by = held ? SPRINGS.drag : landing;
      stepSpring(x, goal.x, by, dt);
      stepSpring(y, goal.y, by, dt);
      stepSpring(w, box.w, SIZE, dt);
      stepSpring(h, box.h, SIZE, dt);
      const speed = Math.abs(x.v) >= Math.abs(y.v) ? x.v : y.v;
      const want = REACH * Math.tanh((Math.abs(speed) * PER_SPEED) / REACH);
      stepSpring(flex, want, FLEX, dt);
      stepSpring(lean, Math.sign(speed) * want, LEAN, dt);
      stepSpring(rise, raised, SPRINGS.press, dt);
      if (atRest(x, goal.x) && atRest(y, goal.y) && atRest(w, box.w) && atRest(h, box.h) && atRest(rise, raised) && Math.abs(flex.x) < 0.002) {
        halt = null;
        rest();
        return false;
      }
      paint(true);
      return true;
    });
  };
  const stop = () => {
    halt?.();
    halt = null;
  };
  const rest = () => {
    if (!box) return;
    stop();
    for (const s of [x, y, w, h, flex, lean, rise]) s.v = 0;
    x.x = goal.x;
    y.x = goal.y;
    w.x = box.w;
    h.x = box.h;
    flex.x = lean.x = 0;
    rise.x = prefersReducedMotion(within) ? 0 : raised;
    paint();
  };

  return {
    to(next, animate) {
      const same = !!box && box.x === next.x && box.y === next.y && box.w === next.w && box.h === next.h;
      if (same && !held) {
        // The box may still be placed differently, after a direction switch.
        if (!halt) paint();
        return;
      }
      const shown = !!box && box.w > 0 && box.h > 0;
      const flat = !(next.w > 0 && next.h > 0);
      held = false;
      box = next;
      goal = { x: next.x + next.w / 2, y: next.y + next.h / 2 };
      landing = springFor(Math.hypot(goal.x - x.x, goal.y - y.x));
      if (flat) {
        // Not laid out (a closed panel, say): be there the next time it is measured.
        box = null;
        stop();
      } else if (shown && (animate || halt) && !prefersReducedMotion(within)) run();
      else rest();
    },
    follow(next, at, vertical) {
      box = next;
      const middle = { x: next.x + next.w / 2, y: next.y + next.h / 2 };
      if (prefersReducedMotion(within)) {
        // No gliding: it steps from item to item under the pointer.
        goal = middle;
        held = true;
        rest();
        return;
      }
      held = true;
      goal = vertical ? { x: middle.x, y: at } : { x: at, y: middle.y };
      run();
    },
    lift(on) {
      const next = on ? (typeof liftBy === "function" ? liftBy() : liftBy) : 0;
      if (next === raised) return;
      raised = next;
      if (box && !prefersReducedMotion(within)) run();
    },
    centre: () => ({ x: x.x, y: y.x }),
    hide() {
      box = null;
      held = false;
      stop();
    },
    stop,
  };
}
