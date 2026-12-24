/* The arithmetic of a slider. Everything here also runs on the UI thread. */
export interface Scale { min: number; max: number; step: number; minGap: number }

const decimals = (n: number) => {
  "worklet";
  const text = String(n), e = text.indexOf("e-");
  return e >= 0 ? Number(text.slice(e + 2)) : (text.split(".")[1] ?? "").length;
};

/** The nearest reachable value, without the rounding noise of 0.1 + 0.2. */
export function snap(value: number, { min, max, step }: Scale): number {
  "worklet";
  const stepped = Math.round((value - min) / step) * step + min;
  return Math.min(max, Math.max(min, Number(stepped.toFixed(Math.min(20, Math.max(decimals(step), decimals(min)))))));
}

/** How far a thumb may go before it would crowd its neighbours. */
export function room(values: readonly number[], index: number, { min, max, minGap }: Scale): [number, number] {
  "worklet";
  const low = index > 0 ? values[index - 1]! + minGap : min;
  const high = index < values.length - 1 ? values[index + 1]! - minGap : max;
  return [Math.min(low, max), Math.max(high, min)];
}

export const toFraction = (value: number, { min, max }: Scale) => {
  "worklet";
  return max > min ? Math.min(1, Math.max(0, (value - min) / (max - min))) : 0;
};

/** The thumb a touch means. Of thumbs that lie on each other, the last wins unless only the first can move. */
export function nearest(fractions: readonly number[], at: number): number {
  "worklet";
  let best = 0;
  for (let i = 1; i < fractions.length; i++) {
    const gap = Math.abs(fractions[i]! - at) - Math.abs(fractions[best]! - at);
    if (gap < 0 || (gap === 0 && at >= fractions[i]!)) best = i;
  }
  return best;
}
