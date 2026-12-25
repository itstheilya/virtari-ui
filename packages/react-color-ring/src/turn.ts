import { animateFrames } from "@virtari-packages/utils";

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
export const wrap = (degrees: number) => ((degrees % 360) + 360) % 360;
/** A whole degree, 0 to 359. */
export const whole = (degrees: number) => wrap(Math.round(degrees));
/** The short way round from one hue to another, -180 to 180. */
export const between = (from: number, to: number) => wrap(to - from + 180) - 180;

export interface TurnPlace {
  /** Where the bead is, and the drop that trails it. Counted on past 360. */
  lead: number;
  late: number;
}

/**
 * A hue as a thing that turns. Degrees are counted on past 360 while it moves,
 * so it always takes the short way round. It draws through `place` and never
 * renders; `shown` and `goal` are for the parts that do.
 */
export class Turn {
  private aim: number;
  private lead: number;
  private late: number;
  private leadSpeed = 0;
  private lateSpeed = 0;
  private trail: { t: number; at: number }[] = [];
  /** Where the finger took hold. */
  private from = 0;
  private stop: (() => void) | null = null;
  private listeners = new Set<() => void>();
  /** The bead is on its way to a finger that landed elsewhere. */
  private coming = false;
  held = false;
  /** The whole degree the bead is at now. */
  shown: number;
  /** The whole degree it is on its way to. */
  goal: number;

  place: (at: TurnPlace) => void = () => {};
  onTurn: (hue: number) => void = () => {};
  onRest: (hue: number) => void = () => {};
  still: () => boolean = () => false;

  constructor(hue: number) {
    this.aim = this.lead = this.late = hue;
    this.shown = this.goal = whole(hue);
  }

  subscribe = (listener: () => void) => {
    this.listeners.add(listener);
    return () => {
      this.listeners.delete(listener);
    };
  };

  /** Turns to a hue the short way round. */
  to(hue: number) {
    this.aim += between(this.aim, hue);
    this.start();
  }

  /** Where the bead is right now, 0 up to 360. */
  get at() {
    return wrap(this.lead);
  }

  /** Takes hold of the bead where it is, also in the middle of a glide. */
  hold() {
    this.held = true;
    this.coming = false;
    this.aim = this.from = this.lead;
    this.trail = [{ t: performance.now(), at: this.aim }];
  }

  /** Calls the held bead over to where a finger landed. */
  come(hue: number) {
    this.coming = true;
    this.to(hue);
    this.from = this.aim;
    this.trail = [{ t: performance.now(), at: this.aim }];
  }

  /** Follows a held pointer. */
  follow(hue: number) {
    this.to(hue);
    const now = performance.now();
    this.trail.push({ t: now, at: this.aim });
    while (this.trail.length > 2 && now - this.trail[0]!.t > RECENT) this.trail.shift();
  }

  /** Lets go. A throw carries on, and `land` may choose where it comes to rest. */
  drop(land: (hue: number) => number) {
    this.held = false;
    const now = performance.now();
    const first = this.trail[0];
    const last = this.trail[this.trail.length - 1];
    let end = this.aim;
    if (first && last && this.trail.length > 2 && now - last.t < RECENT && Math.abs(last.at - this.from) > WAVER && !this.still()) {
      const speed = (last.at - first.at) / Math.max(0.03, (now - first.t) / 1000);
      end += Math.max(-FURTHEST, Math.min(FURTHEST, speed * THROW));
    }
    this.trail = [];
    this.aim = end + between(end, land(wrap(end)));
    this.start();
  }

  draw() {
    this.place({ lead: this.lead, late: this.late });
  }

  destroy() {
    this.stop?.();
    this.stop = null;
    this.held = false;
  }

  private start() {
    const goal = whole(this.aim);
    if (goal !== this.goal) {
      this.goal = goal;
      this.tell();
    }
    this.stop ??= animateFrames(this.step);
  }

  private step = (elapsed: number) => {
    if (this.still()) {
      this.lead = this.late = this.aim;
      this.leadSpeed = this.lateSpeed = 0;
    } else {
      for (let left = elapsed; left > 1e-6; left -= STEP) {
        if (Math.abs(this.aim - this.lead) < 2) this.coming = false;
        const { k, c } = !this.held ? GLIDE : this.coming ? COME : HOLD;
        const dt = Math.min(STEP, left);
        this.leadSpeed += (k * (this.aim - this.lead) - c * this.leadSpeed) * dt;
        this.lead += this.leadSpeed * dt;
        this.lateSpeed += (LATE.k * (this.lead - this.late) - LATE.c * this.lateSpeed) * dt;
        this.late += this.lateSpeed * dt;
      }
    }
    const resting =
      Math.abs(this.aim - this.lead) < 0.05 && Math.abs(this.leadSpeed) < 0.5 &&
      Math.abs(this.lead - this.late) < 0.05 && Math.abs(this.lateSpeed) < 0.5;
    if (resting) {
      this.leadSpeed = this.lateSpeed = 0;
      // At rest nothing depends on the turns counted so far.
      if (!this.held) this.aim = wrap(this.aim);
      this.lead = this.late = this.aim;
    }
    this.draw();
    const shown = whole(this.lead);
    if (shown !== this.shown) {
      this.shown = shown;
      this.tell();
    }
    this.onTurn(wrap(this.lead));
    if (!resting) return true;
    this.stop = null;
    if (!this.held) this.onRest(this.goal);
    return false;
  };

  private tell() {
    this.listeners.forEach((listener) => listener());
  }
}
