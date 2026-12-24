const STEPS = [1, 2, 2.5, 5] as const;

/** Six round values that cover the range, from the 1, 2, 2.5, 5 family. Zero is one of them when it is inside. */
export function niceTicks(low: number, high: number, count = 6): number[] {
  let [min, max] = low <= high ? [low, high] : [high, low];
  if (!Number.isFinite(min) || !Number.isFinite(max)) [min, max] = [0, 1];
  if (min === max) [min, max] = min === 0 ? [0, 1] : [Math.min(0, min), Math.max(0, max)];
  const slots = min < 0 && max > 0 ? Math.max(count, 3) : count;
  const rough = (max - min) / (slots - 1);
  const power = Math.floor(Math.log10(rough));
  const first = STEPS.findIndex((step) => step >= rough / 10 ** power - 1e-10);
  for (let i = first < 0 ? STEPS.length : first; ; i++) {
    const step = STEPS[i % STEPS.length]! * 10 ** (power + Math.floor(i / STEPS.length));
    const middle = min <= 0 && max >= 0 ? 0 : Math.floor((min + max) / 2 / step + 1e-9) * step;
    let below = Math.ceil((middle - min) / step - 1e-9);
    let above = Math.ceil((max - middle) / step - 1e-9);
    const spare = slots - (below + above + 1);
    if (spare < 0) continue;
    if (max > 0) above += spare;
    else below += spare;
    return Array.from({ length: below + above + 1 }, (_, n) => Number((middle + (n - below) * step).toPrecision(12)));
  }
}
