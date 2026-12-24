import { CHART_MARKS, polar } from "@virtari-packages/native-charts-core";
import { Skia, type SkPathBuilder } from "react-native-skia";

export type ChartCurve = "smooth" | "straight" | "step";

const sign = (n: number) => {
  "worklet";
  return n < 0 ? -1 : 1;
};

/** Slopes of a curve that never overshoots its points: the monotone cubic of d3-shape, for x in either direction. */
export function slopes(xs: readonly number[], ys: readonly number[]): number[] {
  "worklet";
  const n = xs.length;
  if (n < 2) return ys.map(() => 0);
  const inner: number[] = new Array(n).fill(0);
  for (let i = 1; i < n - 1; i++) {
    const h0 = xs[i]! - xs[i - 1]!;
    const h1 = xs[i + 1]! - xs[i]!;
    const s0 = h0 ? (ys[i]! - ys[i - 1]!) / h0 : 0;
    const s1 = h1 ? (ys[i + 1]! - ys[i]!) / h1 : 0;
    const p = h0 + h1 ? (s0 * h1 + s1 * h0) / (h0 + h1) : 0;
    inner[i] = (sign(s0) + sign(s1)) * Math.min(Math.abs(s0), Math.abs(s1), 0.5 * Math.abs(p)) || 0;
  }
  const edge = (a: number, b: number, t: number) => {
    const h = xs[b]! - xs[a]!;
    return h ? ((3 * (ys[b]! - ys[a]!)) / h - t) / 2 : t;
  };
  inner[0] = edge(0, 1, n > 2 ? inner[1]! : (ys[1]! - ys[0]!) / (xs[1]! - xs[0]! || 1));
  inner[n - 1] = edge(n - 2, n - 1, n > 2 ? inner[n - 2]! : (ys[1]! - ys[0]!) / (xs[1]! - xs[0]! || 1));
  return inner;
}

/** Height of the smooth curve at any x between its points. */
export function heightAt(xs: readonly number[], ys: readonly number[], x: number): number {
  "worklet";
  const n = xs.length;
  if (!n) return NaN;
  const m = slopes(xs, ys);
  for (let i = 0; i < n - 1; i++) {
    const a = xs[i]!;
    const b = xs[i + 1]!;
    if ((x - a) * (x - b) > 0) continue;
    const h = b - a;
    if (!h) return ys[i]!;
    const t = (x - a) / h;
    const u = 1 - t;
    return u * u * (1 + 2 * t) * ys[i]! + t * t * (3 - 2 * t) * ys[i + 1]! + h * (u * u * t * m[i]! - t * t * u * m[i + 1]!);
  }
  return (x - xs[0]!) * (xs[n - 1]! - xs[0]!) < 0 ? ys[0]! : ys[n - 1]!;
}

function run(builder: SkPathBuilder, xs: readonly number[], ys: readonly number[], curve: ChartCurve, join: boolean, reverse: boolean) {
  "worklet";
  const n = xs.length;
  const m = curve === "smooth" ? slopes(xs, ys) : [];
  const at = (i: number) => (reverse ? n - 1 - i : i);
  const start = at(0);
  if (join) builder.lineTo(xs[start]!, ys[start]!);
  else builder.moveTo(xs[start]!, ys[start]!);
  for (let i = 1; i < n; i++) {
    const p = at(i - 1);
    const q = at(i);
    if (curve === "smooth") {
      const third = (xs[q]! - xs[p]!) / 3;
      builder.cubicTo(xs[p]! + third, ys[p]! + third * m[p]!, xs[q]! - third, ys[q]! - third * m[q]!, xs[q]!, ys[q]!);
    } else {
      if (curve === "step") {
        if (reverse) builder.lineTo(xs[p]!, ys[q]!);
        else builder.lineTo(xs[q]!, ys[p]!);
      }
      builder.lineTo(xs[q]!, ys[q]!);
    }
  }
}

/** A line, or a band down to `floor`. Points without a value leave a gap. */
export function curvePath(xs: readonly number[], ys: readonly number[], curve: ChartCurve, floor?: readonly number[]) {
  "worklet";
  const builder = Skia.PathBuilder.Make();
  let from = 0;
  for (let i = 0; i <= xs.length; i++) {
    const known = i < xs.length && !Number.isNaN(ys[i]!) && !(floor && Number.isNaN(floor[i]!));
    if (known) continue;
    if (i > from) {
      const x = xs.slice(from, i);
      run(builder, x, ys.slice(from, i), curve, false, false);
      if (floor) {
        run(builder, x, floor.slice(from, i), curve, true, true);
        builder.close();
      }
    }
    from = i + 1;
  }
  return builder.detach();
}

export type BarVariant = "solid" | "gradient" | "soft" | "blocks" | "dots";
export interface BarLook {
  variant: BarVariant;
  sideways: boolean;
  rtl: boolean;
  /** All four corners round, for bars that float. */
  floating?: boolean;
}

export function roundRect(builder: SkPathBuilder, x: number, y: number, width: number, height: number, corners: readonly [number, number, number, number]) {
  "worklet";
  if (!(width > 0) || !(height > 0)) return;
  const limit = Math.min(width, height) / 2;
  const [tl, tr, br, bl] = corners.map((r) => ({ x: Math.min(r, limit), y: Math.min(r, limit) }));
  builder.addRRect({ rect: Skia.XYWHRect(x, y, width, height), topLeft: tl!, topRight: tr!, bottomRight: br!, bottomLeft: bl! });
}

/** One bar in any of the five looks. `segment` is 0 for a bar alone, 1 for the outer end of a stack and 2 inside one. */
export function bar(builder: SkPathBuilder, x: number, y: number, width: number, height: number, negative: boolean, segment: number, look: BarLook) {
  "worklet";
  const { variant, sideways, rtl, floating } = look;
  if (segment === 2) {
    const gap = Math.min(CHART_MARKS.gap, (sideways ? width : height) / 2);
    if (sideways) {
      if (rtl) x += gap;
      width -= gap;
    } else {
      y += gap;
      height -= gap;
    }
  }
  if (!(width > 0) || !(height > 0)) return;
  if (variant === "blocks" || variant === "dots") {
    const thick = sideways ? height : width;
    const round = variant === "dots";
    const size = round ? Math.min(thick, 10) : 5;
    const pitch = size + 3;
    const long = sideways ? width : height;
    const count = Math.max(1, Math.round(long / pitch));
    const across = round ? Math.max(1, Math.floor((thick + 3) / pitch)) : 1;
    const inset = round ? (thick - (across * pitch - 3)) / 2 : 0;
    const fromEnd = sideways ? rtl !== negative : !negative;
    for (let i = 0; i < count * across; i++) {
      const step = Math.floor(i / across) * pitch;
      const lane = inset + (i % across) * pitch;
      const along = fromEnd ? long - step - size : step;
      const cx = sideways ? x + along : x + lane;
      const cy = sideways ? y + lane : y + along;
      if (round) builder.addCircle(cx + size / 2, cy + size / 2, size / 2);
      else roundRect(builder, cx, cy, sideways ? size : width, sideways ? height : size, [2, 2, 2, 2]);
    }
    return;
  }
  const r = segment === 2 ? 0 : CHART_MARKS.barRadius;
  const base = floating ? r : segment ? 0 : 2;
  const far = sideways ? negative !== rtl : negative;
  roundRect(builder, x, y, width, height, sideways
    ? (far ? [r, base, base, r] : [base, r, r, base])
    : (far ? [base, base, r, r] : [r, r, base, base]));
}

/** A ring segment with round corners. Zero degrees is up and angles grow clockwise. */
export function sector(builder: SkPathBuilder, cx: number, cy: number, inner: number, outer: number, start: number, end: number, corner: number) {
  "worklet";
  const sweep = end - start;
  if (!(sweep > 0.01) || !(outer > inner)) return;
  const half = Math.sin((Math.min(sweep, 180) / 2) * (Math.PI / 180));
  const big = Math.min(corner, (outer - inner) / 2, sweep < 180 ? (outer * half) / (1 + half) : corner);
  const small = Math.min(corner, (outer - inner) / 2, sweep < 180 && half < 1 ? (inner * half) / (1 - half) : corner);
  const turn = (radius: number, side: number) => (Math.asin(Math.min(1, radius / side)) * 180) / Math.PI;
  const a = turn(big, outer - big);
  const b = turn(small, inner + small);
  const cosA = Math.cos((a * Math.PI) / 180) * (outer - big);
  const cosB = Math.cos((b * Math.PI) / 180) * (inner + small);
  const move = polar(cx, cy, cosA, start);
  builder.moveTo(move[0], move[1]);
  const arc = (radius: number, x: number, y: number, large: boolean, back: boolean) => builder.arcToRotated(radius, radius, 0, !large, back, x, y);
  let p = polar(cx, cy, outer, start + a);
  arc(big, p[0], p[1], false, false);
  p = polar(cx, cy, outer, end - a);
  arc(outer, p[0], p[1], sweep - 2 * a > 180, false);
  p = polar(cx, cy, cosA, end);
  arc(big, p[0], p[1], false, false);
  p = polar(cx, cy, cosB, end);
  builder.lineTo(p[0], p[1]);
  p = polar(cx, cy, inner, end - b);
  arc(small, p[0], p[1], false, false);
  p = polar(cx, cy, inner, start + b);
  arc(inner, p[0], p[1], sweep - 2 * b > 180, true);
  p = polar(cx, cy, cosB, start);
  arc(small, p[0], p[1], false, false);
  builder.close();
}

/** Centre line of a band with round ends, for rings and gauges. Stroke it as wide as the band. */
export function capArc(cx: number, cy: number, radius: number, thickness: number, start: number, end: number) {
  "worklet";
  const builder = Skia.PathBuilder.Make();
  const cap = ((thickness / 2 / Math.max(radius, 1)) * 180) / Math.PI;
  const sweep = Math.max(0.01, end - start - 2 * cap);
  builder.addArc(Skia.XYWHRect(cx - radius, cy - radius, radius * 2, radius * 2), start + cap - 90, sweep);
  return builder.detach();
}
