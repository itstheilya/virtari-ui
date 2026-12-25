import { useSyncExternalStore } from "react";
import { clearBrand, paintBrand, paintLive, tokenHue } from "./brand";

const STEP = 1 / 240;
/* Under a finger the bead keeps up within two frames; let go, it glides; the drop behind it swings once before it rests. */
const HOLD = { k: 1500, c: 76 }, GLIDE = { k: 130, c: 21 }, LATE = { k: 190, c: 15 };
/** The part of its speed, in seconds, that a throw still travels, and the furthest it goes in degrees. */
const THROW = 0.16, FURTHEST = 150;

const whole = (degrees: number) => ((Math.round(degrees) % 360) + 360) % 360;

export type HueParts = { lead: HTMLElement; dot: HTMLElement; late: HTMLElement };

/** The brand hue as a thing that turns. Degrees are counted on past 360, so it always takes the short way round.
 *  A turn writes styles only; React hears the whole degree for the number, and the choice once the turn has settled. */
class HueTurn {
  private goal = 0;
  private lead = 0;
  private leadSpeed = 0;
  private late = 0;
  private lateSpeed = 0;
  private held = false;
  private touched = false;
  private trail: [number, number][] = [];
  private parts: HueParts | null = null;
  private frame = 0;
  private last = 0;
  private painted = NaN;
  private listeners = new Set<() => void>();
  /** The whole degree shown now, and the one chosen last. */
  shown = 0;
  chosen = 0;

  subscribe = (listener: () => void) => { this.listeners.add(listener); return () => { this.listeners.delete(listener); }; };
  private tell() { this.listeners.forEach(listener => listener()); }

  /** The installed brand, read before the page is drawn. */
  reset() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    clearBrand();
    this.touched = this.held = false;
    this.goal = this.lead = this.late = this.shown = this.chosen = tokenHue();
    this.leadSpeed = this.lateSpeed = 0;
    this.painted = NaN;
  }

  attach(parts: HueParts) {
    this.parts = parts;
    this.place();
    /* A page that scrolls while the ring still turns brings other parts into view. */
    const scroll = () => { if (this.frame) this.watch(); };
    window.addEventListener("scroll", scroll, { passive: true });
    return () => { window.removeEventListener("scroll", scroll); this.parts = null; cancelAnimationFrame(this.frame); this.frame = 0; };
  }

  /** Turns to a hue, 0 to 359. */
  to(hue: number) {
    this.goal += ((hue - this.goal) % 360 + 540) % 360 - 180;
    this.chosen = whole(hue);
    this.run();
    this.tell();
  }

  hold(angle: number) {
    this.held = true;
    this.trail = [];
    this.follow(angle);
  }

  follow(angle: number) {
    if (!this.held) return;
    this.goal += ((angle - this.goal) % 360 + 540) % 360 - 180;
    const now = performance.now();
    this.trail.push([now, this.goal]);
    while (this.trail.length > 2 && now - this.trail[0][0] > 100) this.trail.shift();
    this.run();
  }

  drop() {
    if (!this.held) return;
    this.held = false;
    const now = performance.now(), from = this.trail[0];
    const speed = from && !this.calm() ? (this.goal - from[1]) / Math.max(0.03, (now - from[0]) / 1000) : 0;
    this.goal = Math.round(this.goal + Math.max(-FURTHEST, Math.min(FURTHEST, speed * THROW)));
    this.chosen = whole(this.goal);
    this.run();
    this.tell();
  }

  private calm() {
    return matchMedia("(prefers-reduced-motion: reduce)").matches || this.parts?.lead.closest('[data-motion="none"]') !== null;
  }

  private get landing() { return this.parts?.lead.closest<HTMLElement>(".landing"); }

  /** Marks the parts of the page that are in view: they follow the turn. */
  private watch() {
    for (const part of this.landing?.children ?? []) {
      const box = part.getBoundingClientRect();
      part.toggleAttribute("data-live", part.hasAttribute("data-theme") && box.bottom > 0 && box.top < innerHeight);
    }
  }

  private run() {
    this.touched = true;
    if (this.frame || !this.parts) return;
    this.watch();
    this.last = 0;
    this.frame = requestAnimationFrame(this.tick);
  }

  private tick = (now: number) => {
    this.frame = 0;
    let left = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    if (this.calm()) { this.lead = this.late = this.goal; this.leadSpeed = this.lateSpeed = 0; }
    else for (; left > 1e-6; left -= STEP) {
      const dt = Math.min(STEP, left), { k, c } = this.held ? HOLD : GLIDE;
      this.leadSpeed += (k * (this.goal - this.lead) - c * this.leadSpeed) * dt;
      this.lead += this.leadSpeed * dt;
      this.lateSpeed += (LATE.k * (this.lead - this.late) - LATE.c * this.lateSpeed) * dt;
      this.late += this.lateSpeed * dt;
    }
    const still = Math.abs(this.goal - this.lead) < 0.05 && Math.abs(this.leadSpeed) < 0.5 && Math.abs(this.lead - this.late) < 0.05 && Math.abs(this.lateSpeed) < 0.5;
    if (still) { this.lead = this.late = this.goal; this.leadSpeed = this.lateSpeed = 0; }
    this.place();
    if (!still) { this.frame = requestAnimationFrame(this.tick); return; }
    this.chosen = whole(this.goal);
    /* The shaders and the hero read their colors again when this changes: once at the end, not on every frame. */
    this.landing?.setAttribute("data-brand", String(this.chosen));
    paintBrand(this.chosen);
    for (const part of this.landing?.children ?? []) part.removeAttribute("data-live");
    this.tell();
  };

  private place() {
    const { parts, lead, late } = this;
    if (!parts) return;
    parts.lead.style.rotate = parts.dot.style.rotate = `${lead.toFixed(2)}deg`;
    parts.late.style.rotate = `${late.toFixed(2)}deg`;
    if (this.touched && Math.abs(lead - this.painted) > 0.04 || Number.isNaN(this.painted)) {
      this.painted = lead;
      const hue = ((lead % 360) + 360) % 360;
      parts.lead.style.setProperty("--dial-hue", hue.toFixed(1));
      parts.late.style.setProperty("--dial-hue", hue.toFixed(1));
      if (this.touched) paintLive(hue);
    }
    const shown = whole(lead);
    if (shown !== this.shown) { this.shown = shown; this.tell(); }
  }
}

export const hueTurn = new HueTurn();
/** The degree the bead is at, while it moves too. For small parts only: it renders on every degree. */
export const useShownHue = () => useSyncExternalStore(hueTurn.subscribe, () => hueTurn.shown);
/** The hue that was chosen. It changes once per turn. */
export const useChosenHue = () => useSyncExternalStore(hueTurn.subscribe, () => hueTurn.chosen);
