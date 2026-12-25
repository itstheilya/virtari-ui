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
  grips: (HTMLElement | null)[];
  pills: SVGPathElement[];
  ring: SVGPathElement;
  /** The light under the panels. */
  well: HTMLElement | null;
};

export type LiquidEvents = {
  /** The row changed between columns and phone peeks. */
  onCompact: (compact: boolean) => void;
  onBusy: () => void;
  onRest: () => void;
};

const COUNT = 5;
const SAMPLES = 20;
/* The row: stiff enough to arrive in a third of a second, with a trace of overshoot so it lands heavy. */
const ROW_K = 170, ROW_C = 22;
/* While held, the ends chase the pointer more closely. */
const HOLD_K = 420, HOLD_C = 36;
/* The middle of the seam: loose, so it swings past the line two or three times before it is still. */
const MID_K = 480, MID_C = 12.6;
/* While held, the middle stays under the pointer. */
const GRAB_K = 1400, GRAB_C = 75;
/* Share of the pointer's travel the ends of the seam follow; the rest is the bulge. */
const ENDS = 0.5;
/* How much of the ends' acceleration throws the middle the other way. */
const LAG = 0.085;
const OPEN_AT = 0.42;
const FLICK = 400;
const BACK = 18;
const NUDGE = 31, NUDGE_MS = 520;
const STEP = 1 / 240;

const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));
const smooth = (value: number) => { const t = clamp(value, 0, 1); return t * t * (3 - 2 * t); };
const round = (value: number) => Math.round(value * 10) / 10;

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
  private limit = 120;
  private spread = 22;

  /* Edges of the panels: start edge of panel i at 2i, end edge at 2i + 1. */
  private at = new Float64Array(COUNT * 2);
  private speed = new Float64Array(COUNT * 2);
  private aim = new Float64Array(COUNT * 2);
  private rest = new Float64Array(COUNT * 2);

  /* The bulge: seams `from` to `to` share one middle, `mid` pixels ahead of their ends, around height `grab`. */
  private from = 0;
  private to = -1;
  private mid = 0;
  private midSpeed = 0;
  private grab = 0.5;
  private shape = new Float64Array(SAMPLES + 1);
  private shapeAt = -1;
  private part = 0;

  private held = false;
  private side = 1;
  private pulled = 0;
  private want = 0;
  private script = 0;

  private frame = 0;
  private last = 0;
  private busy = false;
  private drawn: string[] = [];
  private shown: number[] = [];
  private lit = -1;
  private curved: boolean[] = [];
  private ringed = false;

  constructor(private parts: LiquidParts, private events: LiquidEvents, open: number) {
    this.open = open;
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
    this.rtl = getComputedStyle(this.parts.root).direction === "rtl";
    if (compact !== this.compact) { this.compact = compact; this.events.onCompact(compact); }
    /* On the narrowest phones every pixel beside the app is taken from it. */
    this.col = compact ? (width < 320 ? 8 : 12) : width < 760 ? 52 : 60;
    this.gap = compact ? (width < 320 ? 4 : 6) : 8;
    this.radius = compact ? 26 : 32;
    this.limit = compact ? 72 : 120;
    this.spread = compact ? 16 : 26;
    this.parts.root.style.setProperty("--liquid-col", `${this.col}px`);
    this.parts.root.style.setProperty("--liquid-turn", this.rtl ? "-1" : "1");
    for (let i = 0; i < COUNT; i++) {
      const own = this.layout(i, new Float64Array(COUNT * 2));
      this.parts.panels[i].style.setProperty("--liquid-app-at", `${own[i * 2]}px`);
      this.parts.panels[i].style.setProperty("--liquid-app-size", `${own[i * 2 + 1] - own[i * 2]}px`);
    }
    this.layout(this.open, this.aim);
    this.rest.set(this.aim);
    if (changed || !this.busy) { this.at.set(this.aim); this.speed.fill(0); }
    this.shapeAt = -1;
    this.place();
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

  /** Puts the two pull strips over the seams of the open panel. They are hit areas and stay still. */
  private place() {
    const reach = this.compact ? 14 : 12, turn = this.rtl ? -1 : 1;
    this.parts.grips.forEach((grip, side) => {
      if (!grip) return;
      const seam = side === 0 ? this.open - 1 : this.open;
      if (seam < 0 || seam >= COUNT - 1) { grip.hidden = true; return; }
      const start = this.rest[seam * 2 + 1], end = this.rest[seam * 2 + 2];
      const from = this.compact && side === 0 ? -6 : start - reach, to = this.compact && side === 1 ? this.width + 6 : end + reach;
      grip.hidden = false;
      grip.style.inlineSize = `${to - from}px`;
      grip.style.transform = `translateX(${turn * from}px)`;
    });
  }

  /* Changes */

  /** Opens a panel. The seams between the old and the new one run across and lag in the middle. */
  show(index: number, height = 0.5, instant = false) {
    if (index === this.open) return;
    this.stopScript();
    const old = this.open;
    this.open = index;
    this.layout(index, this.aim);
    this.rest.set(this.aim);
    this.place();
    if (instant || this.calm || !this.width) return this.settle();
    if (!this.held) { this.from = Math.min(old, index); this.to = Math.max(old, index) - 1; this.grab = height; this.shapeAt = -1; }
    this.run();
  }

  /** Takes hold of the seam before (0) or after (1) the open panel. */
  hold(side: number, height: number) {
    const seam = side === 0 ? this.open - 1 : this.open;
    if (seam < 0 || seam >= COUNT - 1) return false;
    /* A seam caught in mid flight keeps its place under the finger. */
    const base = this.rest[seam * 2 + 2];
    const now = this.from <= seam && seam <= this.to ? this.at[seam * 2 + 2] - base + this.mid : this.at[seam * 2 + 2] - base;
    this.side = side === 0 ? 1 : -1;
    const reveal = clamp(now * this.side, -BACK * 0.98, this.limit * 0.98);
    this.pulled = reveal >= 0 ? Math.atanh(reveal / this.limit) * this.limit : -Math.atanh(-reveal / BACK) * BACK;
    this.mid = now - (this.at[seam * 2 + 2] - base);
    this.from = this.to = seam;
    this.grab = clamp(height, 0, 1);
    this.shapeAt = -1;
    this.held = true;
    this.pull(0);
    this.run();
    return true;
  }

  /** Moves the held seam: `delta` pixels since the last call, towards the inline end. Travel is rubber: it never passes the limit. */
  pull(delta: number) {
    if (!this.held) return;
    this.pulled += delta * this.side;
    const reveal = this.pulled >= 0 ? Math.tanh(this.pulled / this.limit) * this.limit : -Math.tanh(-this.pulled / BACK) * BACK;
    this.want = reveal * this.side;
    const ends = this.calm ? this.want : this.want * ENDS;
    const seam = this.from;
    this.aim[seam * 2 + 1] = this.rest[seam * 2 + 1] + ends;
    this.aim[seam * 2 + 2] = this.rest[seam * 2 + 2] + ends;
  }

  /** Lets go. Past the threshold, or thrown, the neighbour opens: its index is returned. */
  drop(speed: number, cancel = false) {
    if (!this.held) return null;
    this.held = false;
    const reveal = this.want * this.side, thrown = speed * this.side;
    const seam = this.from;
    const next = this.side === 1 ? seam : seam + 1;
    const opens = !cancel && (reveal > this.limit * OPEN_AT || (thrown > FLICK && reveal > 6));
    if (opens) {
      this.open = next;
      this.layout(next, this.aim);
      this.rest.set(this.aim);
      this.place();
    } else this.aim.set(this.rest);
    if (this.calm) this.settle(); else this.run();
    return opens ? next : null;
  }

  /** A short pull and release by itself, to show that the seam moves. */
  nudge() {
    if (this.busy || this.calm || !this.width) return;
    if (!this.hold(this.open > 0 ? 0 : 1, 0.46)) return;
    this.script = performance.now();
  }

  /** A tap on a seam: it trembles, and nothing else happens. */
  pluck(side: number, height: number) {
    if (this.calm || !this.hold(side, height)) return;
    this.held = false;
    this.aim.set(this.rest);
    this.midSpeed += 520 * this.side;
    this.run();
  }

  stopScript() {
    if (!this.script) return;
    this.script = 0;
    this.drop(0, true);
  }

  /** Whether the focus ring is drawn around the open panel. */
  ring(on: boolean) { this.ringed = on; if (on) this.draw(true); }

  get moving() { return this.busy; }
  /** 1, or -1 where the row runs from right to left. */
  get turn() { return this.rtl ? -1 : 1; }

  destroy() { cancelAnimationFrame(this.frame); this.frame = 0; }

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
    this.draw(true);
    if (this.busy) { this.busy = false; delete this.parts.root.dataset.busy; this.events.onRest(); }
  }

  private tick = (now: number) => {
    this.frame = 0;
    const passed = this.last ? Math.min(0.05, (now - this.last) / 1000) : 1 / 60;
    this.last = now;
    if (this.script) {
      const t = (now - this.script) / NUDGE_MS;
      if (t >= 1) { this.script = 0; this.drop(0, true); }
      else { const eased = smooth(t); this.pull(NUDGE * eased - this.pulled); }
    }
    for (let left = passed; left > 1e-6; left -= STEP) this.step(Math.min(STEP, left));
    if (!this.held && this.still()) return this.settle();
    this.draw(false);
    this.frame = requestAnimationFrame(this.tick);
  };

  private step(dt: number) {
    const { at, speed, aim } = this;
    const k = this.held ? HOLD_K : ROW_K, c = this.held ? HOLD_C : ROW_C;
    const lead = this.from * 2 + 2;
    let push = 0;
    for (let i = 0; i < at.length; i++) {
      const force = -k * (at[i] - aim[i]) - c * speed[i];
      if (i === lead) push = force;
      speed[i] += force * dt;
      at[i] += speed[i] * dt;
    }
    if (this.calm) { this.mid = this.midSpeed = this.part = 0; return; }
    if (this.held) {
      const target = this.want - (at[lead] - this.rest[lead]);
      this.midSpeed += (-GRAB_K * (this.mid - target) - GRAB_C * this.midSpeed) * dt;
    } else {
      this.midSpeed += (-MID_K * this.mid - MID_C * this.midSpeed - LAG * push) * dt;
    }
    this.mid += this.midSpeed * dt;
    /* The gap opens with the stretch and with how fast the middle moves, and closes a little later than both. */
    const bend = this.bend();
    const wide = Math.min(this.spread, Math.abs(bend) * 0.2 + Math.abs(this.midSpeed) * 0.012 + (this.held ? Math.abs(this.want) * 0.14 : 0));
    this.part += (wide - this.part) * (1 - Math.exp(-dt * (wide > this.part ? 26 : 16)));
  }

  /** The stretch as drawn: it saturates, so a hard throw cannot fold the seam over. */
  private bend() {
    const most = this.limit * 0.8;
    return Math.tanh(this.mid / most) * most;
  }

  private still() {
    const { at, speed, aim } = this;
    for (let i = 0; i < at.length; i++) if (Math.abs(at[i] - aim[i]) > 0.6 || Math.abs(speed[i]) > 8) return false;
    /* Under a pixel of swing is not seen; ending there keeps the whole motion inside about 700 ms. */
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
    const sweep = rtl ? 0 : 1;
    const top = (i: number) => Math.min(this.radius, Math.max(0, (at[i * 2 + 1] - at[i * 2]) / 2));
    let outline = "";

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

      /* The face of a closed column gives way to its app as the column grows. */
      const closed = this.compact ? (Math.abs(i - this.open) === 1 ? this.col : 0) : this.col;
      const grown = size - closed + (bentEnd ? Math.max(0, bend) : 0) * 0.7 + (bentStart ? Math.max(0, -bend) : 0) * 0.7;
      const face = i === this.open && !this.busy ? 0 : round(1 - smooth(grown / (this.compact ? 22 : 44)));
      const moved = round((rtl ? -1 : 1) * start);
      const key = COUNT * 2 + i * 2;
      if (this.shown[key] !== face) { this.shown[key] = face; parts.faces[i].style.opacity = String(face); }
      if (this.shown[key + 1] !== moved) { this.shown[key + 1] = moved; parts.faces[i].style.transform = `translateX(${moved}px)`; }
    }

    /* Path data is laid out when it changes, so the ring is only drawn while it shows and the handles move by transform. */
    if (this.ringed) parts.ring.setAttribute("d", outline);

    /* The handles ride on the seams of the open panel, at the height of the middle of the window. */
    const half = this.compact ? 14 : 18, middle = this.shape[SAMPLES >> 1];
    for (let side = 0; side < 2; side++) {
      const seam = side === 0 ? this.open - 1 : this.open;
      const there = seam >= 0 && seam < COUNT - 1 && at[seam * 2 + 2] - at[seam * 2 + 1] > 1;
      const bent = seam >= this.from && seam <= this.to;
      const centre = there ? x((at[seam * 2 + 1] + at[seam * 2 + 2]) / 2 + (bent ? bend * middle : 0)) : -99;
      const key = COUNT * 4 + side;
      if (this.shown[key] !== centre || force) {
        this.shown[key] = centre;
        parts.pills[side].style.transform = `translate(${centre}px, ${round(height / 2 - half)}px)`;
        parts.pills[side].style.visibility = there ? "" : "hidden";
        if (force) parts.pills[side].setAttribute("d", `M0 0v${half * 2}`);
      }
    }

    const lead = this.from * 2 + 2, live = this.to >= this.from;
    const peak = clamp(this.grab, 0.2, 0.8);
    const openness = live ? clamp(part / this.spread, 0, 1) : 0;
    const light = round(openness);
    /* Set on the light itself: on the window it would restyle every panel on every frame. */
    if (light !== this.lit) { this.lit = light; parts.well?.style.setProperty("--liquid-open", String(light)); }

    const wake = this.wake;
    const seamAt = live ? (at[lead - 1] + at[lead]) / 2 + bend : (at[this.open * 2] + at[this.open * 2 + 1]) / 2;
    wake.x = clamp((rtl ? width - seamAt : seamAt) / width, 0, 1);
    if (light > 0) parts.well?.style.setProperty("--liquid-seam", `${seamAt.toFixed(1)}px`);
    wake.y = peak;
    wake.pull = clamp(((rtl ? -1 : 1) * bend) / (this.limit * 0.8), -1, 1);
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
