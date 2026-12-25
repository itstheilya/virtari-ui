/* The motion of the stage: five panels in a row, one open, and seams between them that bend like liquid.
   Everything is written to the DOM through refs; React never renders a frame. Lengths are CSS pixels,
   measured from the inline start, and mirrored only when a path or a transform is written. */

/** What the light behind the seam reads each frame. */
export type Wake = {
  /** Place of the moving seam across the window, 0 to 1 from the left. */
  x: number;
  /** Height at which it was grabbed, 0 at the top. */
  y: number;
  /** How far the middle is stretched ahead of or behind the ends, -1 to 1. */
  pull: number;
  /** How far the gap has opened, 0 to 1. */
  open: number;
};

export type LiquidParts = {
  root: HTMLElement;
  panels: HTMLElement[];
  faces: HTMLElement[];
  /** The apps that are mounted, by panel; React fills and empties it. */
  apps: (HTMLElement | null)[];
  grips: (HTMLElement | null)[];
  pills: SVGPathElement[];
  ring: SVGPathElement;
  /** The light under the panels. */
  well: HTMLElement | null;
};

export type LiquidEvents = {
  /** The row changed between columns and phone peeks. */
  onCompact: (compact: boolean) => void;
  /** A panel is about to be uncovered and needs its app. */
  onNeed: (panel: number) => void;
  onBusy: () => void;
  onRest: () => void;
};

const COUNT = 5;
const SAMPLES = 20;
/* The row: stiff enough to arrive in a third of a second, with a trace of overshoot so it lands heavy. */
const ROW_K = 170, ROW_C = 22;
/* While held, the ends of the seam chase their place closely: what is left behind is the bend that speed makes. */
const HOLD_K = 900, HOLD_C = 54;
/* The middle of the seam: loose, so it swings past the line two or three times before it is still. */
const MID_K = 480, MID_C = 12.6;
/* How much of the ends' acceleration throws the middle the other way. */
const LAG = 0.085;
/* Past either end of its run the seam is rubber: the ends give this share of what the middle gives. */
const GIVE = 0.4;
/* A release faster than this, in pointer pixels a second, decides by its direction alone. */
const FLICK = 450;
/* Otherwise the seam goes where it would be after this many seconds at its speed. */
const AHEAD = 0.2;
const NUDGE_MS = 560;
/* After a release the springs take hold over this many seconds, so the hand's speed is not cut off. */
const TAKE = 0.12;
const STEP = 1 / 240;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const smooth = (value: number) => { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t); };
const round = (value: number) => Math.round(value * 10) / 10;
/** Rubber: follows one to one at first, with no bend in the curve where it starts, and stiffens towards `most`, which it never reaches. */
const rubber = (value: number, most: number) => value / Math.sqrt(1 + (value / most) ** 2);
/** How steep `rubber` is at `value`. */
const fall = (value: number, most: number) => (1 + (value / most) ** 2) ** -1.5;
/* The share of the room a bend may take before it is bowed out. */
const FREE = 0.6;
/** Leaves a bend alone up to that share of `most` and bows out above, so a hard throw cannot fold the seam over. */
const tame = (value: number, most: number) => {
  const free = most * FREE, size = Math.abs(value);
  return size <= free ? value : Math.sign(value) * (free + (most - free) * Math.tanh((size - free) / (most - free)));
};

export class Liquid {
  readonly wake: Wake = { x: 0.5, y: 0.5, pull: 0, open: 0 };
  open: number;
  compact = false;
  calm = false;

  private width = 0;
  private height = 0;
  private rtl = false;
  private col = 60;
  private gap = 8;
  private radius = 32;
  private spread = 22;
  /* How far a seam runs to open its neighbour, and the stretch of its middle halfway there. */
  private far = 1;
  private belly = 60;
  private past = 40;
  private wrong = 28;
  private pad = 100;

  /* Every layout of the row, by open panel: start edge of panel i at 2i, end edge at 2i + 1. */
  private lay: Float64Array[] = [];
  /* Where each app's content starts while its panel is the open one. All apps are equally wide. */
  private home = new Float64Array(COUNT);
  private at = new Float64Array(COUNT * 2);
  private speed = new Float64Array(COUNT * 2);
  private aim = new Float64Array(COUNT * 2);

  /* The bulge: seams `from` to `to` share one middle, `mid` pixels ahead of their ends, around height `grab`.
     Seam -1 is the outer edge of the first panel and seam COUNT - 1 that of the last. */
  private from = 0;
  private to = -1;
  private mid = 0;
  private midSpeed = 0;
  private grab = 0.5;
  private shape = new Float64Array(SAMPLES + 1);
  private shapeAt = -1;
  private part = 0;

  /* The pull. `pulled` is the pointer's travel and `want` the line's, both counted towards opening. */
  private held = false;
  private flat = false;
  private side = 1;
  private next = -1;
  private pulled = 0;
  private want = 0;
  private seen = 0;
  private wantSpeed = 0;
  /* The curve from pointer to line: one to one for `ease` pixels, then up to `gain`, so `reach` pixels of travel open it. */
  private reach = 1;
  private ease = 1;
  private gain = 1;
  private script = 0;
  private nudged = 0;
  private free = 1;

  private frame = 0;
  private last = 0;
  private busy = false;
  private drawn: string[] = [];
  private shown: number[] = [];
  private moved = new WeakMap<HTMLElement, string>();
  private wide = new Float64Array(COUNT);
  private lit = -1;
  private curved: boolean[] = [];
  private ringed = false;

  constructor(private parts: LiquidParts, private events: LiquidEvents, open: number) {
    this.open = open;
    for (let i = 0; i < COUNT; i++) this.lay.push(new Float64Array(COUNT * 2));
  }

  /* Layout */

  /** Reads the size of the window and lays the row out again. Returns false until it has a size. */
  measure() {
    const panel = this.parts.panels[0];
    const width = panel.clientWidth, height = panel.clientHeight;
    if (!width || !height) return false;
    const compact = width < 600;
    const changed = width !== this.width || compact !== this.compact;
    this.width = width; this.height = height;
    const css = getComputedStyle(this.parts.root);
    this.rtl = css.direction === "rtl";
    if (compact !== this.compact) { this.compact = compact; this.events.onCompact(compact); }
    /* On the narrowest phones every pixel beside the app is taken from it. */
    this.col = compact ? (width < 320 ? 8 : 12) : width < 760 ? 52 : 60;
    this.gap = compact ? (width < 320 ? 4 : 6) : 8;
    this.radius = (compact ? 26 : 32) * (Number(css.getPropertyValue("--site-r")) || 1);
    this.spread = compact ? 16 : 26;
    const { col, gap } = this;
    /* One width for every app, so a line drawn across two of them crosses the same words. */
    const size = compact ? width - 2 * (col + gap) : width - (COUNT - 1) * (col + gap);
    this.far = compact ? width - 2 * col - gap : size - col;
    /* The ends stay behind the middle by this much halfway; under a third of the run, so they never go backwards. */
    this.belly = clamp(this.far * 0.14, 30, 84);
    /* On a phone the rubber is short: the sliver beside the seam is squeezed, never pushed out. */
    this.past = compact ? 20 : 48;
    this.wrong = compact ? 20 : 32;
    this.pad = col + gap + 40;
    for (let i = 0; i < COUNT; i++) {
      const own = this.layout(i, this.lay[i]);
      this.home[i] = own[i * 2] + (own[i * 2 + 1] - own[i * 2] - size) / 2;
    }
    const style = this.parts.root.style;
    style.setProperty("--liquid-col", `${col}px`);
    style.setProperty("--liquid-app-size", `${size}px`);
    style.setProperty("--liquid-app-pad", `${this.pad}px`);
    if (changed && this.held) { this.held = false; this.script = 0; }
    if (!this.held) this.aim.set(this.lay[this.open]);
    if (changed || !this.busy) { this.at.set(this.aim); this.speed.fill(0); }
    this.shapeAt = -1;
    this.draw(true);
    return true;
  }

  /** Where every edge stands when panel `open` is the open one. */
  private layout(open: number, into: Float64Array) {
    const { width, col, gap, compact } = this;
    if (!compact) {
      const wide = width - (COUNT - 1) * (col + gap);
      for (let i = 0, x = 0; i < COUNT; i++) {
        const size = i === open ? wide : col;
        into[i * 2] = x; into[i * 2 + 1] = x + size; x += size + gap;
      }
      return into;
    }
    /* A phone shows the open panel and a sliver of each neighbour; the rest wait outside. */
    const before = open > 0 ? col + gap : 0, after = open < COUNT - 1 ? col + gap : 0;
    for (let i = 0; i < COUNT; i++) {
      const step = i - open;
      if (step === 0) { into[i * 2] = before; into[i * 2 + 1] = width - after; }
      else if (step === -1) { into[i * 2] = 0; into[i * 2 + 1] = col; }
      else if (step === 1) { into[i * 2] = width - col; into[i * 2 + 1] = width; }
      else { into[i * 2] = into[i * 2 + 1] = step < 0 ? -gap : width + gap; }
    }
    return into;
  }

  /** The edge a seam is measured by: the start of the panel after it, or the end of the last panel. */
  private lead(seam: number) { return seam < COUNT - 1 ? seam * 2 + 2 : seam * 2 + 1; }
  private lone(seam: number) { return seam < 0 || seam >= COUNT - 1; }

  /* The pull */

  /** Sets the curve from pointer to line. A mouse keeps the line under it; a finger gets it open within a thumb's swipe. */
  private tune(touch: boolean) {
    const far = this.far;
    this.reach = touch ? Math.min(far, 160 + 0.3 * Math.max(0, far - 160)) : far;
    this.ease = this.reach * 0.35;
    this.gain = 1 + (far - this.reach) / (this.reach - this.ease * Math.tanh(this.reach / this.ease));
  }

  /** Travel of the line for `travel` of the pointer. One curve, rising everywhere, with no step in its slope:
   *  rubber against the pull, the run itself, and rubber again once the neighbour is open. */
  private line(travel: number) {
    if (travel < 0) return -rubber(-travel, this.wrong);
    if (this.lone(this.from)) return rubber(travel, this.past);
    const { reach, ease, gain } = this;
    if (travel <= reach) return travel + (gain - 1) * (travel - ease * Math.tanh(travel / ease));
    return this.far + rubber(this.slope(reach) * (travel - reach), this.past);
  }

  private slope(travel: number) {
    if (travel < 0) return fall(-travel, this.wrong);
    if (this.lone(this.from)) return fall(travel, this.past);
    const { reach, ease, gain } = this;
    const run = (value: number) => 1 + (gain - 1) * Math.tanh(value / ease) ** 2;
    return travel <= reach ? run(travel) : run(reach) * fall(run(reach) * (travel - reach), this.past);
  }

  /** The pointer travel that puts the line at `place`. */
  private travel(place: number) {
    const most = this.lone(this.from) ? this.past : this.far + this.past;
    const goal = clamp(place, -this.wrong * 0.97, most - this.past * 0.03);
    let low = -8 * this.wrong, high = this.reach + 8 * this.past;
    for (let i = 0; i < 48; i++) { const middle = (low + high) / 2; if (this.line(middle) < goal) low = middle; else high = middle; }
    return (low + high) / 2;
  }

  /** Where the ends of the line stand when its middle is at `place`: behind it by a belly that is widest halfway
   *  and gone at both ends of the run. Outside the run they give like rubber. */
  private ends(place: number) {
    if (this.flat) return place;
    if (place <= 0 || this.lone(this.from)) return place * GIVE;
    if (place >= this.far) return this.far + (place - this.far) * GIVE;
    return place - this.belly * Math.sin((Math.PI * place) / this.far);
  }

  /** Aims the whole row at the place the pull has reached: every edge is part of the way between two layouts. */
  private follow() {
    const place = this.line(this.pulled), seam = this.from;
    this.want = place;
    const ends = this.ends(place), base = this.lay[this.open];
    if (this.lone(seam)) { this.aim.set(base); this.aim[this.lead(seam)] += ends * this.side; return; }
    const share = clamp(ends / this.far, 0, 1), over = (ends - share * this.far) * this.side, goal = this.lay[this.next];
    for (let i = 0; i < this.aim.length; i++) this.aim[i] = base[i] + (goal[i] - base[i]) * share;
    this.aim[seam * 2 + 1] += over; this.aim[seam * 2 + 2] += over;
  }

  /* Changes */

  /** Opens a panel. The seams between the old and the new one run across and lag in the middle. */
  show(index: number, height = 0.5, instant = false) {
    if (index === this.open) return;
    this.script = 0;
    this.held = false;
    this.free = 1;
    const old = this.open;
    this.open = index;
    this.aim.set(this.lay[index]);
    if (instant || this.quiet() || !this.width) return this.settle();
    this.from = Math.min(old, index); this.to = Math.max(old, index) - 1; this.grab = height; this.shapeAt = -1;
    this.run();
  }

  /** Takes hold of the seam before (0) or after (1) the open panel, or of the row's outer edge where there is none.
   *  A seam caught in mid flight goes on from where it is. */
  hold(side: number, height: number, touch = false) {
    if (!this.width) return false;
    const seam = side === 0 ? this.open - 1 : this.open, lead = this.lead(seam);
    const was = this.from <= seam && seam <= this.to ? this.mid : 0;
    this.side = side === 0 ? 1 : -1;
    this.next = this.open - this.side;
    this.from = this.to = seam;
    this.grab = clamp(height, 0, 1);
    this.shapeAt = -1;
    this.flat = this.quiet();
    this.tune(touch);
    const ends = (this.at[lead] - this.lay[this.open][lead]) * this.side;
    this.pulled = this.travel(ends + was * this.side);
    this.seen = this.line(this.pulled);
    this.wantSpeed = this.speed[lead] * this.side;
    this.held = true;
    if (!this.lone(seam)) this.events.onNeed(this.next);
    this.follow();
    this.run();
    return true;
  }

  /** Moves the held seam: `delta` pixels of the pointer since the last call, towards the inline end. */
  pull(delta: number) {
    if (!this.held) return;
    this.pulled += delta * this.side;
    this.follow();
  }

  /** Lets go with the pointer moving at `speed` pixels a second towards the inline end. The row settles in the nearer
   *  state, counting where its speed would carry it. If that is the neighbour, its index is returned. */
  drop(speed: number, cancel = false) {
    if (!this.held) return null;
    this.held = false;
    this.free = 0;
    const thrown = speed * this.side, lead = this.lead(this.from);
    const opens = !cancel && !this.lone(this.from) && (thrown > FLICK ? this.want > 8 : thrown >= -FLICK && this.want + thrown * this.slope(this.pulled) * AHEAD > this.far / 2);
    /* The middle leaves the hand at the hand's speed. */
    if (!this.flat) this.midSpeed = thrown * this.slope(this.pulled) * this.side - this.speed[lead];
    if (opens) this.open = this.next;
    this.aim.set(this.lay[this.open]);
    if (this.flat) this.settle(); else this.run();
    return opens ? this.open : null;
  }

  /** A short pull and release by itself, to show that the seam moves. */
  nudge() {
    if (this.busy || this.quiet() || !this.width) return;
    if (!this.hold(this.open > 0 ? 0 : 1, 0.46)) return;
    this.nudged = this.compact ? 44 : 72;
    this.script = performance.now();
  }

  /** A tap on a seam: it trembles, and nothing else happens. */
  pluck(side: number, height: number) {
    if (this.quiet() || !this.hold(side, height)) return;
    this.held = false;
    this.aim.set(this.lay[this.open]);
    this.midSpeed += 520 * this.side;
    this.run();
  }

  stopScript() {
    if (!this.script) return;
    this.script = 0;
    this.drop(0, true);
  }

  /** Draws again after React has mounted or removed an app. */
  sync() { this.draw(true); }

  /** Whether the focus ring is drawn around the open panel. */
  ring(on: boolean) { this.ringed = on; if (on) this.draw(true); }

  get moving() { return this.busy; }
  /** 1, or -1 where the row runs from right to left. */
  get turn() { return this.rtl ? -1 : 1; }

  destroy() { cancelAnimationFrame(this.frame); this.frame = 0; }

  /** No springs: asked for by the system, or by `data-motion="none"` on anything around the window. */
  private quiet() { return this.calm || this.parts.root.closest('[data-motion="none"]') !== null; }

  /* Frames */

  private run() {
    if (!this.busy) { this.busy = true; this.parts.root.dataset.busy = ""; this.events.onBusy(); }
    if (!this.frame) { this.last = 0; this.frame = requestAnimationFrame(this.tick); }
  }

  private settle() {
    cancelAnimationFrame(this.frame);
    this.frame = 0;
    this.at.set(this.aim); this.speed.fill(0);
    this.mid = this.midSpeed = this.part = 0;
    this.to = this.from - 1;
    if (this.busy) { this.busy = false; delete this.parts.root.dataset.busy; }
    this.draw(true);
    this.events.onRest();
  }

  private tick = (now: number) => {
    this.frame = 0;
    const passed = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    if (this.script) {
      const t = (now - this.script) / NUDGE_MS;
      if (t >= 1) { this.script = 0; this.drop(0, true); }
      else this.pull((this.nudged * smooth(t) - this.pulled) * this.side);
    }
    for (let left = passed; left > 1e-6; left -= STEP) this.step(Math.min(STEP, left));
    if (!this.held && this.still()) return this.settle();
    this.draw(false);
    this.frame = requestAnimationFrame(this.tick);
  };

  private step(dt: number) {
    const { at, speed, aim } = this;
    if (this.flat && this.held) { at.set(aim); speed.fill(0); this.mid = this.midSpeed = this.part = 0; return; }
    if (!this.held) this.free += dt;
    const take = this.held ? 1 : smooth(this.free / TAKE);
    const k = this.held ? HOLD_K : ROW_K * take, c = this.held ? HOLD_C : ROW_C;
    const lead = this.lead(this.from);
    let push = 0;
    for (let i = 0; i < at.length; i++) {
      const force = -k * (at[i] - aim[i]) - c * speed[i];
      if (i === lead) push = force;
      speed[i] += force * dt;
      at[i] += speed[i] * dt;
    }
    if (this.held) {
      /* The middle is the pointer's: it stands where the curve puts it, and the ends make the bend by coming after. */
      this.wantSpeed += ((this.want - this.seen) / dt - this.wantSpeed) * (1 - Math.exp(-dt * 30));
      this.seen = this.want;
      const base = this.lay[this.open];
      this.mid = this.want * this.side - (at[lead] - base[lead]);
      /* The film only stretches so far: past that it is taut and takes the ends along, however fast the pull. */
      const over = Math.abs(this.mid) - this.room() * FREE;
      if (over > 0 && (this.lone(this.from) || (this.want > 0 && this.want < this.far))) {
        const pulls = Math.sign(this.mid) * over;
        if (this.lone(this.from)) at[lead] += pulls;
        else { const goal = this.lay[this.next], share = (pulls * this.side) / this.far; for (let i = 0; i < at.length; i++) at[i] += (goal[i] - base[i]) * share; }
        this.mid -= pulls;
      }
      this.midSpeed = this.wantSpeed * this.side - speed[lead];
    } else {
      this.midSpeed += (-MID_K * take * this.mid - MID_C * this.midSpeed - LAG * push) * dt;
      this.mid += this.midSpeed * dt;
    }
    /* The gap opens with the stretch and with how fast the middle moves, and closes a little later than both. */
    const wide = Math.min(this.spread, Math.abs(this.bend()) * 0.24 + Math.abs(this.midSpeed) * 0.012);
    this.part += (wide - this.part) * (1 - Math.exp(-dt * (wide > this.part ? 26 : 16)));
  }

  /** The most the seams may bulge: a little over the belly, and less than the width of the panel they bulge into. */
  private room() {
    const { at, from, to } = this;
    /* Towards the end the seams bulge into the panel after the last of them, towards the start into the one before the first. */
    const into = this.mid > 0 ? to + 1 : from;
    const most = (this.belly * 1.2) / FREE;
    return into >= 0 && into < COUNT ? Math.min(most, Math.max(10, at[into * 2 + 1] - at[into * 2] - 10)) : most;
  }

  /** The stretch as drawn: the true one while it is held, bowed out below `room` when it is thrown. */
  private bend() { return this.to < this.from ? 0 : tame(this.mid, this.room()); }

  private still() {
    const { at, speed, aim } = this;
    for (let i = 0; i < at.length; i++) if (Math.abs(at[i] - aim[i]) > 0.6 || Math.abs(speed[i]) > 8) return false;
    /* Under a pixel of swing is not seen; ending there keeps the whole motion short. */
    return Math.abs(this.mid) < 1 && Math.abs(this.midSpeed) < 22 && this.part < 1;
  }

  /* The curve of a seam: pinned where it meets the corners, highest at the grab height, and tighter there
     than a bow, the way a film of liquid follows a finger. */
  private curve() {
    if (this.shapeAt === this.grab) return;
    this.shapeAt = this.grab;
    const peak = clamp(this.grab, 0.2, 0.8);
    for (let i = 0; i <= SAMPLES; i++) {
      const t = i / SAMPLES;
      const bow = smooth(t < peak ? t / peak : (1 - t) / (1 - peak));
      const near = Math.exp(-(((t - peak) / 0.21) ** 2));
      this.shape[i] = bow * (0.5 + 0.5 * near);
    }
  }

  private draw(force: boolean) {
    const { parts, at, width, height, rtl } = this;
    if (!width) return;
    this.curve();
    const bend = this.bend(), part = this.part;
    const x = (value: number) => round(rtl ? width - value : value);
    const turn = rtl ? -1 : 1, sweep = rtl ? 0 : 1;
    const top = (i: number) => Math.min(this.radius, Math.max(0, (at[i * 2 + 1] - at[i * 2]) / 2));
    let outline = "";
    /* Every app stands at one place, wherever its panel is: the place of the open one, or between two of them
       by how far each panel has opened. A seam that crosses the window then crosses the same words on both sides. */
    let place = 0, weight = 0;
    const wide = this.wide;

    for (let i = 0; i < COUNT; i++) {
      const start = at[i * 2], end = at[i * 2 + 1], size = end - start;
      /* Start edge belongs to seam i - 1, end edge to seam i. */
      const bentStart = i - 1 >= this.from && i - 1 <= this.to, bentEnd = i >= this.from && i <= this.to;
      let path: string;
      if (size < 0.5 || end < 0 || start > width) path = "M0 0Z";
      else if (!force && !bentStart && !bentEnd && !this.curved[i] && this.shown[i * 2] === start && this.shown[i * 2 + 1] === end) path = this.drawn[i];
      else {
        const r = top(i), span = height - 2 * r;
        const s = bentStart ? bend + part / 2 : 0, e = bentEnd ? bend - part / 2 : 0;
        path = `M${x(start + r)} 0H${x(end - r)}A${round(r)} ${round(r)} 0 0 ${sweep} ${x(end)} ${round(r)}`;
        if (e) path += this.edge(end, e, r, span, 1, x); else path += `V${round(height - r)}`;
        path += `A${round(r)} ${round(r)} 0 0 ${sweep} ${x(end - r)} ${round(height)}H${x(start + r)}A${round(r)} ${round(r)} 0 0 ${sweep} ${x(start)} ${round(height - r)}`;
        if (s) path += this.edge(start, s, r, span, -1, x); else path += `V${round(r)}`;
        path += `A${round(r)} ${round(r)} 0 0 ${sweep} ${x(start + r)} 0Z`;
      }
      this.shown[i * 2] = start; this.shown[i * 2 + 1] = end; this.curved[i] = bentStart || bentEnd;
      if (path !== this.drawn[i]) {
        this.drawn[i] = path;
        parts.panels[i].style.clipPath = `path("${path}")`;
      }
      if (i === this.open) outline = path;

      const own = this.lay[i], grown = clamp((size - this.col) / (own[i * 2 + 1] - own[i * 2] - this.col), 0, 1);
      place += this.home[i] * grown; weight += grown; wide[i] = grown;

      /* The face of a closed column gives way to its app as the column grows. */
      const more = size - this.col + (bentEnd ? Math.max(0, bend) : 0) * 0.7 + (bentStart ? Math.max(0, -bend) : 0) * 0.7;
      const face = i === this.open && !this.busy ? 0 : round(1 - smooth(more / (this.compact ? 22 : 44)));
      const moved = round(turn * start);
      const key = COUNT * 2 + i * 2;
      if (this.shown[key] !== face) { this.shown[key] = face; parts.faces[i].style.opacity = String(face); }
      if (this.shown[key + 1] !== moved) { this.shown[key + 1] = moved; parts.faces[i].style.transform = `translateX(${moved}px)`; }
    }

    /* Whole pixels keep the words sharp while they drift. */
    const origin = `translateX(${turn * (Math.round(weight > 0.01 ? place / weight : this.home[this.open]) - this.pad)}px)`;
    for (const app of parts.apps) if (app && this.moved.get(app) !== origin) { this.moved.set(app, origin); app.style.transform = origin; }

    /* Path data is laid out when it changes, so the ring is only drawn while it shows and the handles move by transform. */
    if (this.ringed) parts.ring.setAttribute("d", outline);

    /* A handle rides on every seam, at the height of the middle of the window, and shows as far as a panel beside it is open:
       the two of the open panel at rest, and no handle ever jumps when another panel takes over. */
    const half = this.compact ? 14 : 18, middle = this.shape[SAMPLES >> 1], hand = this.compact ? 14 : 12;
    for (let seam = 0; seam < COUNT - 1; seam++) {
      const there = at[seam * 2 + 2] - at[seam * 2 + 1] > 1 && at[seam * 2 + 2] > 0 && at[seam * 2 + 1] < width;
      const lean = seam >= this.from && seam <= this.to ? bend * middle : 0;
      const centre = there ? x((at[seam * 2 + 1] + at[seam * 2 + 2]) / 2 + lean) : -99;
      const clear = there ? round(smooth(Math.max(wide[seam], wide[seam + 1]) * 2)) : 0;
      const key = COUNT * 4 + seam * 2, pill = parts.pills[seam];
      if (this.shown[key] !== centre || force) {
        this.shown[key] = centre;
        pill.style.transform = `translate(${centre}px, ${round(height / 2 - half)}px)`;
        if (force) pill.setAttribute("d", `M0 0v${half * 2}`);
      }
      if (this.shown[key + 1] !== clear) { this.shown[key + 1] = clear; pill.style.opacity = String(clear); }
    }

    /* The pull strips go with the seams of the open panel, so a seam can be caught wherever it is.
       Where the row ends, the strip lies on its outer edge. */
    const strip = this.compact ? this.col + this.gap + hand + 6 : this.gap + 2 * hand, inner = this.compact ? 20 : 14;
    for (let side = 0; side < 2; side++) {
      const grip = parts.grips[side];
      if (!grip) continue;
      const seam = side === 0 ? this.open - 1 : this.open, lone = this.lone(seam);
      const lean = seam >= this.from && seam <= this.to ? bend * middle : 0;
      const from = lone ? (side === 0 ? inner - strip : width - inner)
        : this.compact && side === 0 ? at[seam * 2 + 2] + hand - strip + lean : at[seam * 2 + 1] - hand + lean;
      const put = round(turn * from), key = COUNT * 6 + side;
      if (this.shown[key] !== put || force) {
        this.shown[key] = put;
        grip.style.transform = `translateX(${put}px)`;
        if (force) grip.style.inlineSize = `${strip}px`;
      }
    }

    const lead = this.lead(this.from), live = this.to >= this.from;
    const peak = clamp(this.grab, 0.2, 0.8);
    const openness = live ? clamp(part / this.spread, 0, 1) : 0;
    const light = round(openness);
    /* Set on the light itself: on the window it would restyle every panel on every frame. */
    if (light !== this.lit) { this.lit = light; parts.well?.style.setProperty("--liquid-open", String(light)); }

    const wake = this.wake;
    const edge = this.lone(this.from) ? at[lead] : (at[lead - 1] + at[lead]) / 2;
    const seamAt = live ? edge + bend : (at[this.open * 2] + at[this.open * 2 + 1]) / 2;
    wake.x = clamp((rtl ? width - seamAt : seamAt) / width, 0, 1);
    if (light > 0) parts.well?.style.setProperty("--liquid-seam", `${seamAt.toFixed(1)}px`);
    wake.y = peak;
    wake.pull = clamp((turn * bend) / (this.belly * 1.2), -1, 1);
    wake.open = openness;
  }

  /** One bent edge, top to bottom (way 1) or bottom to top (way -1), as a chain of quadratic curves through the samples. */
  private edge(base: number, bend: number, r: number, span: number, way: 1 | -1, x: (value: number) => number) {
    const shape = this.shape;
    let out = "";
    let lastX = base, lastY = way === 1 ? r : r + span;
    for (let n = 1; n <= SAMPLES; n++) {
      const i = way === 1 ? n : SAMPLES - n;
      const px = base + bend * shape[i], py = r + (span * i) / SAMPLES;
      if (n === SAMPLES) out += `Q${x(lastX)} ${round(lastY)} ${x(px)} ${round(py)}`;
      else if (n > 1) out += `Q${x(lastX)} ${round(lastY)} ${x((lastX + px) / 2)} ${round((lastY + py) / 2)}`;
      else out += `L${x((lastX + px) / 2)} ${round((lastY + py) / 2)}`;
      lastX = px; lastY = py;
    }
    return out;
  }
}
