/*
 * Spring laws and values adapted from Liquid Glass UI (MIT, Copyright (c) 2026
 * Bilal Abdullah Gürşen, https://github.com/bilalgursen/liquid-glass). The pull
 * numbers come from Glass HQ's liquid-glass 0.0.2 (MIT). See THIRD_PARTY_NOTICES.md.
 */

export type Spring = { x: number; v: number };
export type SpringConfig = { omega: number; zeta: number };

/** The same springs as the `--vds-spring-*` tokens, for motion that follows a pointer. */
export const SPRINGS = {
  press: { omega: 25, zeta: 0.66 },
  swell: { omega: 20, zeta: 0.55 },
  slide: { omega: 23, zeta: 0.82 },
  settle: { omega: 21, zeta: 0.84 },
  glide: { omega: 16, zeta: 0.96 },
  bud: { omega: 18, zeta: 0.7 },
  gel: { omega: (2 * Math.PI) / 0.4, zeta: 0.58 },
  quick: { omega: 42, zeta: 1 },
  drag: { omega: 40, zeta: 0.999 },
} as const satisfies Record<string, SpringConfig>;

/** Exact damped spring step. Frame-rate independent. Returns true while moving. */
export function stepSpring(s: Spring, target: number, { omega, zeta }: SpringConfig, dt: number): boolean {
  const d = s.x - target;
  if (zeta > 0.9995) {
    const b = s.v + omega * d;
    const e = Math.exp(-omega * dt);
    s.x = target + (d + b * dt) * e;
    s.v = (s.v - omega * b * dt) * e;
  } else {
    const wd = omega * Math.sqrt(1 - zeta * zeta);
    const b = (s.v + zeta * omega * d) / wd;
    const e = Math.exp(-zeta * omega * dt);
    const cos = Math.cos(wd * dt);
    const sin = Math.sin(wd * dt);
    const x = (d * cos + b * sin) * e;
    s.x = target + x;
    s.v = e * wd * (b * cos - d * sin) - zeta * omega * x;
  }
  const scale = Math.max(1, Math.abs(target));
  if (Math.abs(s.x - target) < 5e-4 * scale && Math.abs(s.v) < 0.005 * scale) {
    s.x = target;
    s.v = 0;
    return false;
  }
  return true;
}

/** A short pull follows almost one to one; a long one nears `limit` and never reaches it. */
export function rubberBand(offset: number, limit: number, resistance = 0.55): number {
  if (!(limit > 0)) return 0;
  return Math.sign(offset) * limit * (1 - 1 / ((Math.abs(offset) * resistance) / limit + 1));
}

export function prefersReducedMotion(): boolean {
  return typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
}

/** Runs `step(dt)` every frame until it returns false. Returns a stop function. */
export function animateFrames(step: (dt: number) => boolean): () => void {
  let raf = 0;
  let last = 0;
  const frame = (now: number) => {
    const dt = last ? Math.min((now - last) / 1000, 1 / 30) : 1 / 60;
    last = now;
    raf = step(dt) ? requestAnimationFrame(frame) : 0;
  };
  raf = requestAnimationFrame(frame);
  return () => cancelAnimationFrame(raf);
}
