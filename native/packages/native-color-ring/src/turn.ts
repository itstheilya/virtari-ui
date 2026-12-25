/* The same turn as on the web (`packages/react-color-ring/src/turn.ts`), written for the UI thread. */
const STEP = 1 / 240;
/* Under a finger the bead keeps up within two frames; let go, it glides; the drop behind it swings once before it rests. */
const HOLD = { k: 1500, c: 76 };
/** A finger that lands away from the bead calls it over, softer than it is held. */
const COME = { k: 420, c: 40 };
const GLIDE = { k: 130, c: 21 };
const LATE = { k: 190, c: 15 };
/** The part of its speed, in seconds, that a throw still travels, and the furthest it goes in degrees. */
const THROW = 0.16;
const FURTHEST = 150;
/** A press that moved less than this, in degrees, was a tap that wavered. It is not thrown. */
const WAVER = 6;
/** Speed is read over this much of the end of a drag (ms). */
const RECENT = 100;

/** 0 up to 360. */
export const wrap = (degrees: number) => { "worklet"; return ((degrees % 360) + 360) % 360; };
/** A whole degree, 0 to 359. */
export const whole = (degrees: number) => { "worklet"; return wrap(Math.round(degrees)); };
/** The short way round from one hue to another, -180 to 180. */
export const between = (from: number, to: number) => { "worklet"; return wrap(to - from + 180) - 180; };

export interface TurnState {
  /** Where the bead is going, where it is, and the drop that trails it. Counted on past 360. */
  aim: number;
  lead: number;
  late: number;
  leadSpeed: number;
  lateSpeed: number;
  held: boolean;
  coming: boolean;
}

export const turnAt = (hue: number): TurnState => ({ aim: hue, lead: hue, late: hue, leadSpeed: 0, lateSpeed: 0, held: false, coming: false });

/** One frame of `elapsed` seconds. `still` puts everything in place at once. */
export function stepTurn(from: TurnState, elapsed: number, still: boolean): { state: TurnState; resting: boolean } {
  "worklet";
  const { aim, held } = from;
  let { lead, late, leadSpeed, lateSpeed, coming } = from;
  if (still) {
    lead = late = aim;
    leadSpeed = lateSpeed = 0;
  } else {
    for (let left = elapsed; left > 1e-6; left -= STEP) {
      const dt = Math.min(STEP, left);
      if (Math.abs(aim - lead) < 2) coming = false;
      const { k, c } = !held ? GLIDE : coming ? COME : HOLD;
      leadSpeed += (k * (aim - lead) - c * leadSpeed) * dt;
      lead += leadSpeed * dt;
      lateSpeed += (LATE.k * (lead - late) - LATE.c * lateSpeed) * dt;
      late += lateSpeed * dt;
    }
  }
  const resting = Math.abs(aim - lead) < 0.05 && Math.abs(leadSpeed) < 0.5 && Math.abs(lead - late) < 0.05 && Math.abs(lateSpeed) < 0.5;
  if (!resting) return { state: { aim, lead, late, leadSpeed, lateSpeed, held, coming }, resting };
  // At rest nothing depends on the turns counted so far.
  const rest = held ? aim : wrap(aim);
  return { state: { aim: rest, lead: rest, late: rest, leadSpeed: 0, lateSpeed: 0, held, coming }, resting };
}

export type Trail = { t: number; at: number }[];

/** The trail of a drag with one more point, without what is too old to count. */
export function trace(trail: Trail, at: number, now: number): Trail {
  "worklet";
  const next = [...trail, { t: now, at }];
  while (next.length > 2 && now - next[0]!.t > RECENT) next.shift();
  return next;
}

/** Where a bead let go now would coast to, when it was taken at `from`. */
export function thrown(trail: Trail, from: number, aim: number, now: number): number {
  "worklet";
  const first = trail[0], last = trail[trail.length - 1];
  if (!first || !last || trail.length < 3 || now - last.t > RECENT || Math.abs(last.at - from) <= WAVER) return aim;
  const speed = (last.at - first.at) / Math.max(0.03, (now - first.t) / 1000);
  return aim + Math.max(-FURTHEST, Math.min(FURTHEST, speed * THROW));
}
