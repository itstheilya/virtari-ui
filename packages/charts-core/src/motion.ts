/* Functions marked "worklet" also run on the UI thread in React Native. The web ignores the mark. */

/** The same springs as the `--vds-spring-*` tokens, as progress over their token duration. */
const SPRINGS = {
  settle: { omega: (2 * Math.PI) / 0.4, zeta: 0.85, seconds: 0.46 },
  slide: { omega: 14, zeta: 0.75, seconds: 0.53 },
  bud: { omega: 10.8, zeta: 0.75, seconds: 0.68 },
} as const;

export type ChartSpring = keyof typeof SPRINGS;

/** Spring position for a clock that runs from 0 to 1. Starts at 0, ends at exactly 1. */
export function springEase(name: ChartSpring): (t: number) => number {
  "worklet";
  const { omega, zeta, seconds } = SPRINGS[name];
  const wd = omega * Math.sqrt(1 - zeta * zeta);
  return (t) => {
    "worklet";
    if (t <= 0) return 0;
    if (t >= 1) return 1;
    const s = t * seconds;
    return 1 - Math.exp(-zeta * omega * s) * (Math.cos(wd * s) + ((zeta * omega) / wd) * Math.sin(wd * s));
  };
}

/** Gives each of `count` marks its own window inside one clock, so they start one after another. */
export function staggered(t: number, index: number, count: number, overlap = 0.55): number {
  "worklet";
  if (count < 2) return t;
  const start = (index / (count - 1)) * (1 - overlap);
  return Math.min(1, Math.max(0, (t - start) / overlap));
}

/** Milliseconds. `enter` is the first draw, `update` a change of data, `glide` the tooltip and cursor. */
export const CHART_MOTION = { enter: 900, update: 460, glide: 250 } as const;

export const mix = (from: number, to: number, t: number) => {
  "worklet";
  return from + (to - from) * t;
};
