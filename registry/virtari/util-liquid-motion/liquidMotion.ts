/*
 * How a pressable control moves: the swell under a pointer, the press, the
 * pull and the swing back. The laws and the pull numbers are adapted from
 * Liquid Glass UI (MIT, Copyright (c) 2026 Bilal Abdullah Gürşen,
 * https://github.com/bilalgursen/liquid-glass). See THIRD_PARTY_NOTICES.md.
 */
import { SPRINGS, animateFrames, prefersReducedMotion, rubberBand, stepSpring, type Spring, type SpringConfig } from "./spring";

/** Every number of the motion, in one place. Times are in milliseconds. */
export const LIQUID_MOTION = {
  /** Width and height swell on their own springs, so they settle out of phase like a drop. */
  hoverX: { omega: 18, zeta: 0.5 },
  hoverY: { omega: 13, zeta: 0.45 },
  /** Going down is critically damped; coming up overshoots a little. */
  down: SPRINGS.quick,
  up: SPRINGS.press,
  /** The swell adds `grow` of the height on every side, between `growMin` and `growMax` px. */
  grow: 0.035,
  growMin: 1,
  growMax: 2,
  /** The content takes this share of what the body grows or stretches. */
  contentShare: 0.25,
  /** A touch shows its press after `touchDelay`, unless it has moved `touchSlop` px: that is a scroll. */
  touchDelay: 40,
  touchSlop: 8,
  /** A press stays visible at least this long, however short the tap. */
  minPress: 130,
  /** A pulse swells to `pulse` times the hover swell for `pulseHold`, then lets go. */
  pulse: 1.8,
  pulseHold: 220,
  /** A control whose own size has changed (a new label) flows from the old size to the new one. */
  fit: { omega: 22, zeta: 0.78 },
  /** Pull: see PULL in the source project. Small controls follow from the press point, larger ones once the pointer is past their edge. */
  smallUntil: 72,
  smallReach: 4,
  smallReachPerPx: 0.15,
  reach: 3,
  reachPerPx: 0.04,
  reachMax: 10,
  resistance: 0.55,
  follow: 0.18,
  followPerPx: 5e-4,
  release: { omega: (2 * Math.PI) / 0.5, zeta: 0.58 },
  stretch: 0.5,
  stretchPerSpeed: 7e-5,
  smallStretchMax: 0.2,
  stretchMax: 0.12,
} as const;

export interface LiquidMotionOptions {
  /** Let a held mouse or pen pull the control a few pixels, then swing back. Default true. */
  pull?: boolean;
  /**
   * Move the control's body on springs: it swells under a fine pointer, goes
   * down under a press, stretches along a pull and swings back. The amounts
   * come from `--vds-press-scale` and `--vds-hover-scale` on the control.
   * Off, only the press light and the pull are driven. Default false.
   */
  body?: boolean;
  /** The children that keep their shape while the body swells or stretches around them. */
  content?: string;
  /** A press that starts inside a part matching this belongs to that part, not to the control. */
  ignore?: string;
  /**
   * When the control's own size changes (its label became another), the body
   * flows from the old size to the new one instead of jumping. Needs `body`.
   * Default false.
   */
  fit?: boolean;
}

export interface LiquidMotion {
  /** Swell once and let go, for something that has just succeeded or settled. */
  pulse(): void;
  destroy(): void;
}

const FRAME = 1 / 60;
const now = () => performance.now();
const still = prefersReducedMotion;
// Liquid glass moves and lights its own parts: there the engine owns `scale` and `translate`.
const glass = (el: Element) => el.matches("[data-vds-glass-ready], :has(> [data-vds-glass-ready])");
const off = (el: Element) => el.matches(":disabled, [aria-disabled='true']");

type Pose = { scale: string; translate: string; content: string; rest: boolean };

export function bindLiquidMotion(el: HTMLElement, { pull = true, body = false, content, ignore, fit = false }: LiquidMotionOptions = {}): LiquidMotion {
  const M = LIQUID_MOTION;
  const s = { press: sp(), gx: sp(), gy: sp(), tx: sp(), ty: sp(), fw: sp(), fh: sp(), fx: sp(), fy: sp() };
  const goal = { x: 0, y: 0 };
  let w = 1;
  let h = 1;
  let pressScale = 1;
  let hoverScale = 1;
  let grow = 0;
  let hovered = false;
  let pressed = false;
  let pulsing = false;
  // The pointer that is down, and where the control's middle was at that moment.
  let held: { id: number; x: number; y: number; cx: number; cy: number; touch: boolean } | null = null;
  let shownAt = 0;
  let timer = 0;
  let pulseTimer = 0;
  let anims: Animation[] = [];
  let loop: (() => void) | null = null;
  let inner: HTMLElement[] = [];
  let synced = 0;

  const measure = () => {
    w = Math.max(el.offsetWidth, 1);
    h = Math.max(el.offsetHeight, 1);
    inner = content ? [...el.querySelectorAll<HTMLElement>(content)] : [];
    if (!body || still(el)) {
      pressScale = hoverScale = 1;
      grow = 0;
      return;
    }
    const style = getComputedStyle(el);
    const read = (name: string, or: number) => {
      const n = parseFloat(style.getPropertyValue(name));
      return Number.isFinite(n) ? n : or;
    };
    pressScale = read("--vds-press-scale", 1);
    hoverScale = read("--vds-hover-scale", 1);
    grow = hoverScale === 1 ? 0 : Math.min(M.growMax, Math.max(M.growMin, M.grow * h));
  };

  const advance = (dt: number, to = s) => {
    const band = held ? { omega: (2 * Math.PI) / (M.follow + M.followPerPx * Math.max(w, h)), zeta: 1 } : M.release;
    // A press goes all the way down: the swell lets go under it and comes back on release.
    const swell = pulsing ? M.pulse : hovered && !pressed ? 1 : 0;
    const a = stepSpring(to.press, pressed ? 1 : 0, pressed ? M.down : M.up, dt);
    const b = stepSpring(to.gx, swell, M.hoverX, dt);
    const c = stepSpring(to.gy, swell, M.hoverY, dt);
    const d = stepSpring(to.tx, goal.x, band, dt);
    const e = stepSpring(to.ty, goal.y, band, dt);
    // What is left of the way from the old size and place to the new ones.
    let f = false;
    for (const part of [to.fw, to.fh, to.fx, to.fy]) if (part.x || part.v) f = stepSpring(part, 0, M.fit, dt) || f;
    return a || b || c || d || e || f;
  };

  const pose = (at = s): Pose => {
    // One scale for the whole control, then the body alone grows by pixels.
    const k = (1 + (pressScale - 1) * at.press.x) * (1 + (hoverScale - 1) * at.gx.x);
    const bx = k + (2 * grow * at.gx.x) / w;
    const by = k + (2 * grow * at.gy.x) / h;
    // A pull stretches along its way and thins across it.
    const most = Math.max(w, h) <= M.smallUntil ? M.smallStretchMax : M.stretchMax;
    const along = (p: Spring, length: number) => Math.min(most, (M.stretch * Math.abs(p.x)) / length + M.stretchPerSpeed * Math.abs(p.v));
    const kx = along(at.tx, w);
    const ky = along(at.ty, h);
    const ox = bx * ((1 + kx) / Math.sqrt(1 + ky));
    const oy = by * ((1 + ky) / Math.sqrt(1 + kx));
    // The content never takes the change of size: its letters keep their shape.
    const sx = ox * (1 + at.fw.x);
    const sy = oy * (1 + at.fh.x);
    const cx = (k + (ox - k) * M.contentShare) / sx;
    const cy = (k + (oy - k) * M.contentShare) / sy;
    const mx = at.tx.x + at.fx.x;
    const my = at.ty.x + at.fy.x;
    const moved = Math.abs(mx) > 0.01 || Math.abs(my) > 0.01;
    const even = Math.abs(sx - 1) < 2e-4 && Math.abs(sy - 1) < 2e-4;
    return {
      scale: `${sx.toFixed(4)} ${sy.toFixed(4)}`,
      translate: `${mx.toFixed(2)}px ${my.toFixed(2)}px`,
      content: `${cx.toFixed(4)} ${cy.toFixed(4)}`,
      rest: even && !moved,
    };
  };

  const cancel = () => {
    for (const a of anims) a.cancel();
    anims = [];
  };
  // Brings the springs to where the running animation is now. Call it before a goal changes.
  const sync = () => {
    const t = anims[0]?.currentTime;
    if (typeof t !== "number" || t <= synced) return;
    advance((t - synced) / 1000);
    synced = t;
  };
  const clearInline = () => {
    el.style.removeProperty("scale");
    el.style.removeProperty("translate");
    for (const part of inner) part.style.removeProperty("scale");
  };

  /**
   * Plays the springs from where they are to their goals as one animation.
   * The browser runs it off the main thread, so the swing back stays smooth
   * while a click handler is busy.
   */
  const play = () => {
    const sim = Object.fromEntries(Object.entries(s).map(([name, part]) => [name, { ...part }])) as typeof s;
    const frames: Pose[] = [pose(sim)];
    let moving = true;
    for (let i = 0; moving && i < 150; i++) {
      moving = advance(FRAME, sim);
      frames.push(pose(sim));
    }
    const old = anims;
    anims = [];
    synced = 0;
    const last = frames[frames.length - 1]!;
    if (frames.every((f) => f.rest)) {
      // Nothing to show (motion is off, or this control has no amounts): the springs just arrive.
      advance(10);
    } else {
      const timing: KeyframeAnimationOptions = { duration: Math.max(1, (frames.length - 1) * FRAME * 1000), fill: "both" };
      const travels = frames.some((f) => f.translate !== "0.00px 0.00px");
      // `translate` is only touched by a pull: effects and attention animations use it too.
      const host = el.animate(frames.map((f) => (travels ? { scale: f.scale, translate: f.translate } : { scale: f.scale })), timing);
      anims.push(host);
      for (const part of inner) anims.push(part.animate(frames.map((f) => ({ scale: f.content })), timing));
      if (last.rest) host.onfinish = () => {
        if (anims[0] !== host) return;
        sync();
        cancel();
      };
    }
    for (const a of old) a.cancel();
  };

  const go = () => {
    if (!loop) play();
  };

  // While a pointer pulls, the goal moves with it: the springs are stepped frame by frame.
  const follow = () => {
    if (loop) return;
    sync();
    cancel();
    loop = animateFrames((dt) => {
      advance(dt);
      const p = pose();
      el.style.scale = p.scale;
      el.style.translate = p.translate;
      for (const part of inner) part.style.scale = p.content;
      return true;
    });
  };
  const unfollow = () => {
    if (!loop) return;
    loop();
    loop = null;
    clearInline();
  };

  const light = (x: number, y: number) => {
    const box = el.getBoundingClientRect();
    // The box is scaled while it moves; the light is placed in the control's own pixels.
    el.style.setProperty("--vds-press-x", `${(((x - box.left) / Math.max(box.width, 1)) * w).toFixed(1)}px`);
    el.style.setProperty("--vds-press-y", `${(((y - box.top) / Math.max(box.height, 1)) * h).toFixed(1)}px`);
  };

  const show = () => {
    if (!held && !shownAt) return;
    sync();
    shownAt = now();
    pressed = true;
    el.setAttribute("data-pressed", "");
    go();
  };
  const release = () => {
    sync();
    clearTimeout(timer);
    timer = 0;
    shownAt = 0;
    held = null;
    goal.x = goal.y = 0;
    pressed = false;
    el.removeAttribute("data-pressed");
    window.removeEventListener("pointermove", move);
    window.removeEventListener("pointerup", up);
    window.removeEventListener("pointercancel", drop);
    if (off(el)) hovered = false;
    if (loop) {
      unfollow();
      play();
    } else go();
  };

  const down = (e: PointerEvent) => {
    if (e.button !== 0 || off(el) || glass(el) || (ignore && (e.target as Element).closest?.(ignore))) return;
    clearTimeout(timer);
    sync();
    measure();
    light(e.clientX, e.clientY);
    const box = el.getBoundingClientRect();
    held = { id: e.pointerId, x: e.clientX, y: e.clientY, cx: box.left + box.width / 2 - s.tx.x, cy: box.top + box.height / 2 - s.ty.x, touch: e.pointerType === "touch" };
    window.addEventListener("pointermove", move);
    window.addEventListener("pointerup", up);
    window.addEventListener("pointercancel", drop);
    // A finger that lands may be starting a scroll: wait a moment before it counts as a press.
    if (held.touch) timer = window.setTimeout(show, M.touchDelay);
    else show();
  };
  const move = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    if (!pressed) {
      if (Math.hypot(e.clientX - held.x, e.clientY - held.y) > M.touchSlop) release();
      return;
    }
    if (body) light(e.clientX, e.clientY);
    if (!pull || held.touch || still(el)) return;
    sync();
    const size = Math.max(w, h);
    const small = size <= M.smallUntil;
    const past = (at: number, mid: number, half: number) => at - Math.min(mid + half, Math.max(mid - half, at));
    const dx = small ? e.clientX - held.x : past(e.clientX, held.cx, w / 2);
    const dy = small ? e.clientY - held.y : past(e.clientY, held.cy, h / 2);
    const reach = small ? M.smallReach + M.smallReachPerPx * size : Math.min(M.reachMax, M.reach + M.reachPerPx * size);
    goal.x = rubberBand(dx, reach, M.resistance);
    goal.y = rubberBand(dy, reach, M.resistance);
    if (goal.x || goal.y || s.tx.x || s.ty.x) follow();
  };
  const up = (e: PointerEvent) => {
    if (!held || e.pointerId !== held.id) return;
    // A tap shorter than the wait is still a press, and is shown whole.
    if (!pressed) {
      clearTimeout(timer);
      show();
    }
    sync();
    held = null;
    goal.x = goal.y = 0;
    if (loop) {
      unfollow();
      play();
    }
    timer = window.setTimeout(release, Math.max(0, shownAt + M.minPress - now()));
  };
  const drop = (e: PointerEvent) => {
    if (held && e.pointerId === held.id) release();
  };

  const enter = (e: PointerEvent) => {
    if (e.pointerType === "touch" || off(el) || glass(el)) return;
    sync();
    hovered = true;
    measure();
    light(e.clientX, e.clientY);
    go();
  };
  const leave = () => {
    if (!hovered) return;
    sync();
    hovered = false;
    go();
  };
  const hover = (e: PointerEvent) => {
    if (hovered && !held) light(e.clientX, e.clientY);
  };
  // A key press has no point: it lights and presses from the middle.
  const keydown = (e: KeyboardEvent) => {
    if (e.repeat || (e.key !== " " && e.key !== "Enter") || e.target !== el || off(el) || glass(el)) return;
    clearTimeout(timer);
    sync();
    measure();
    el.style.removeProperty("--vds-press-x");
    el.style.removeProperty("--vds-press-y");
    shownAt = 1;
    show();
    // Enter acts on the way down, and its keyup may land on another page.
    if (e.key === "Enter") timer = window.setTimeout(release, M.minPress);
  };
  const keyup = (e: KeyboardEvent) => {
    if (e.key === " " && pressed && !held) timer = window.setTimeout(release, Math.max(0, shownAt + M.minPress - now()));
  };
  const blur = () => {
    if (pressed || held) release();
  };

  // The size and place the control had at its last layout, in its offset parent.
  let box: { w: number; h: number; x: number; y: number; page: number } | null = null;
  const watch = fit && body && typeof ResizeObserver !== "undefined" ? new ResizeObserver(() => {
    const next = { w: el.offsetWidth, h: el.offsetHeight, x: el.offsetLeft + el.offsetWidth / 2, y: el.offsetTop + el.offsetHeight / 2, page: window.innerWidth };
    const was = box;
    box = next;
    // A page that was resized, a control that fills its row or one that was hidden did not change its own size.
    if (!was || !was.w || !next.w || was.page !== next.page || el.matches("[data-full-width]") || glass(el) || still(el)) return;
    if (Math.abs(was.w - next.w) < 0.5 && Math.abs(was.h - next.h) < 0.5) return;
    sync();
    measure();
    s.fw.x = (was.w * (1 + s.fw.x)) / next.w - 1;
    s.fh.x = (was.h * (1 + s.fh.x)) / next.h - 1;
    // Only a control that may be pulled is moved: elsewhere `translate` belongs to an effect.
    if (pull) {
      s.fx.x += was.x - next.x;
      s.fy.x += was.y - next.y;
    }
    go();
  }) : null;
  watch?.observe(el);

  el.addEventListener("pointerdown", down);
  window.addEventListener("blur", blur);
  if (body) {
    el.addEventListener("pointerenter", enter);
    el.addEventListener("pointerleave", leave);
    el.addEventListener("pointermove", hover);
    el.addEventListener("keydown", keydown);
    el.addEventListener("keyup", keyup);
    el.addEventListener("blur", blur);
  }

  return {
    pulse() {
      if (!body || glass(el) || still(el)) return;
      clearTimeout(pulseTimer);
      sync();
      measure();
      // A control that does not swell under a pointer still swells for a pulse.
      if (!grow) grow = Math.min(M.growMax, Math.max(M.growMin, M.grow * h));
      pulsing = true;
      go();
      pulseTimer = window.setTimeout(() => {
        sync();
        pulsing = false;
        go();
      }, M.pulseHold);
    },
    destroy() {
      watch?.disconnect();
      el.removeEventListener("pointerdown", down);
      el.removeEventListener("pointerenter", enter);
      el.removeEventListener("pointerleave", leave);
      el.removeEventListener("pointermove", hover);
      el.removeEventListener("keydown", keydown);
      el.removeEventListener("keyup", keyup);
      el.removeEventListener("blur", blur);
      window.removeEventListener("blur", blur);
      window.removeEventListener("pointermove", move);
      window.removeEventListener("pointerup", up);
      window.removeEventListener("pointercancel", drop);
      clearTimeout(timer);
      clearTimeout(pulseTimer);
      loop?.();
      cancel();
      clearInline();
      el.removeAttribute("data-pressed");
    },
  };
}

/** A small part settling into a new state: it comes in a little small and springs to its size. */
export function liquidSettle(el: HTMLElement | null, from = 0.86) {
  if (!el || !el.animate || still(el)) return;
  const frames = [{ scale: from }, { scale: 1 }];
  const spring = getComputedStyle(el).getPropertyValue("--vds-spring-bud").trim() || "ease-out";
  try {
    el.animate(frames, { duration: 400, easing: spring });
  } catch {
    // An engine without linear() easing.
    el.animate(frames, { duration: 400, easing: "ease-out" });
  }
}

function sp(): Spring {
  return { x: 0, v: 0 };
}

export type { SpringConfig };
