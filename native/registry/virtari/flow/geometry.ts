/* Edge paths. Everything here runs on the UI thread while a node or the canvas moves. */
import type { FlowPosition } from "./types";

export interface FlowBox { x: number; y: number; w: number; h: number }
export type EdgeKind = "bezier" | "smoothstep" | "step" | "straight";

export function sideVector(side: FlowPosition): { x: number; y: number } {
  "worklet";
  return side === "top" ? { x: 0, y: -1 } : side === "bottom" ? { x: 0, y: 1 } : side === "left" ? { x: -1, y: 0 } : { x: 1, y: 0 };
}

/** Middle of one side of a box. */
export function anchorOf(box: FlowBox, side: FlowPosition): { x: number; y: number } {
  "worklet";
  const v = sideVector(side);
  return { x: box.x + box.w / 2 + (v.x * box.w) / 2, y: box.y + box.h / 2 + (v.y * box.h) / 2 };
}

function reach(distance: number, scale: number): number {
  "worklet";
  return distance >= 0 ? 0.5 * distance : 0.25 * 25 * scale * Math.sqrt(-distance / scale);
}

function control(x: number, y: number, side: FlowPosition, ox: number, oy: number, scale: number): { x: number; y: number } {
  "worklet";
  switch (side) {
    case "left": return { x: x - reach(x - ox, scale), y };
    case "right": return { x: x + reach(ox - x, scale), y };
    case "top": return { x, y: y - reach(y - oy, scale) };
    default: return { x, y: y + reach(oy - y, scale) };
  }
}

/** Corner points of an orthogonal route between two sides. */
export function stepPoints(sx: number, sy: number, from: FlowPosition, tx: number, ty: number, to: FlowPosition, gap: number): number[] {
  "worklet";
  const a = sideVector(from), b = sideVector(to);
  const ax = sx + a.x * gap, ay = sy + a.y * gap, bx = tx + b.x * gap, by = ty + b.y * gap;
  const points = [sx, sy];
  if (a.x === 0 && b.x === 0) {
    // Both vertical. Straight through the middle when the target is ahead, otherwise around.
    if (a.y !== b.y && (by - ay) * a.y >= 0) { const mid = (sy + ty) / 2; points.push(sx, mid, tx, mid); }
    else if (a.y === b.y) { const out = a.y > 0 ? Math.max(ay, by) : Math.min(ay, by); points.push(sx, out, tx, out); }
    else { const mid = (sx + tx) / 2; points.push(ax, ay, mid, ay, mid, by, bx, by); }
  } else if (a.y === 0 && b.y === 0) {
    if (a.x !== b.x && (bx - ax) * a.x >= 0) { const mid = (sx + tx) / 2; points.push(mid, sy, mid, ty); }
    else if (a.x === b.x) { const out = a.x > 0 ? Math.max(ax, bx) : Math.min(ax, bx); points.push(out, sy, out, ty); }
    else { const mid = (sy + ty) / 2; points.push(ax, ay, ax, mid, bx, mid, bx, by); }
  } else if (a.x === 0) {
    if ((ty - sy) * a.y > 0 && (sx - tx) * b.x > 0) points.push(sx, ty);
    else points.push(ax, ay, bx, ay, bx, by);
  } else if ((tx - sx) * a.x > 0 && (sy - ty) * b.y > 0) points.push(tx, sy);
  else points.push(ax, ay, ax, by, bx, by);
  points.push(tx, ty);
  return points;
}

function roundedPath(points: number[], radius: number): string {
  "worklet";
  let d = `M${points[0]} ${points[1]}`;
  const count = points.length / 2;
  for (let i = 1; i < count - 1; i++) {
    const px = points[2 * i - 2]!, py = points[2 * i - 1]!, x = points[2 * i]!, y = points[2 * i + 1]!, nx = points[2 * i + 2]!, ny = points[2 * i + 3]!;
    const before = Math.abs(x - px) + Math.abs(y - py), after = Math.abs(nx - x) + Math.abs(ny - y);
    const r = Math.min(radius, before / 2, after / 2);
    if (r < 0.5) { d += `L${x} ${y}`; continue; }
    d += `L${x - Math.sign(x - px) * r} ${y - Math.sign(y - py) * r}Q${x} ${y} ${x + Math.sign(nx - x) * r} ${y + Math.sign(ny - y) * r}`;
  }
  return `${d}L${points[points.length - 2]} ${points[points.length - 1]}`;
}

function halfway(points: number[]): { x: number; y: number } {
  "worklet";
  let total = 0;
  for (let i = 2; i < points.length; i += 2) total += Math.abs(points[i]! - points[i - 2]!) + Math.abs(points[i + 1]! - points[i - 1]!);
  let left = total / 2;
  for (let i = 2; i < points.length; i += 2) {
    const dx = points[i]! - points[i - 2]!, dy = points[i + 1]! - points[i - 1]!;
    const length = Math.abs(dx) + Math.abs(dy);
    if (length >= left && length > 0) return { x: points[i - 2]! + (dx * left) / length, y: points[i - 1]! + (dy * left) / length };
    left -= length;
  }
  return { x: points[0]!, y: points[1]! };
}

export interface EdgeShape {
  d: string;
  /** Closed arrowhead at the target, or an empty string. */
  arrow: string;
  /** Middle of the edge, where a label sits. */
  x: number;
  y: number;
}

/**
 * Path between two anchors in screen points. `scale` is the zoom, so corner
 * radius and arrowhead stay in proportion to the nodes.
 */
export function edgeShape(kind: EdgeKind, sx: number, sy: number, from: FlowPosition, tx: number, ty: number, to: FlowPosition, scale: number, arrow: number): EdgeShape {
  "worklet";
  let d: string, x: number, y: number;
  let ux: number, uy: number;
  if (kind === "straight") {
    d = `M${sx} ${sy}L${tx} ${ty}`;
    x = (sx + tx) / 2; y = (sy + ty) / 2;
    const length = Math.hypot(tx - sx, ty - sy) || 1;
    ux = (tx - sx) / length; uy = (ty - sy) / length;
  } else {
    const into = sideVector(to);
    ux = -into.x; uy = -into.y;
    if (kind === "bezier") {
      const c1 = control(sx, sy, from, tx, ty, scale), c2 = control(tx, ty, to, sx, sy, scale);
      d = `M${sx} ${sy}C${c1.x} ${c1.y} ${c2.x} ${c2.y} ${tx} ${ty}`;
      x = 0.125 * sx + 0.375 * c1.x + 0.375 * c2.x + 0.125 * tx;
      y = 0.125 * sy + 0.375 * c1.y + 0.375 * c2.y + 0.125 * ty;
    } else {
      const points = stepPoints(sx, sy, from, tx, ty, to, 24 * scale);
      d = roundedPath(points, kind === "step" ? 0 : 16 * scale);
      const mid = halfway(points);
      x = mid.x; y = mid.y;
    }
  }
  const size = arrow * scale;
  const bx = tx - ux * size, by = ty - uy * size, wx = -uy * size * 0.5, wy = ux * size * 0.5;
  return { d, arrow: arrow ? `M${tx} ${ty}L${bx + wx} ${by + wy}L${bx - wx} ${by - wy}Z` : "", x, y };
}

/** Distance from a point to a polyline, for telling which edge a tap is on. */
export function distanceToPolyline(px: number, py: number, points: number[]): number {
  let least = Infinity;
  for (let i = 2; i < points.length; i += 2) {
    const ax = points[i - 2]!, ay = points[i - 1]!, bx = points[i]!, by = points[i + 1]!;
    const dx = bx - ax, dy = by - ay;
    const t = Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / (dx * dx + dy * dy || 1)));
    least = Math.min(least, Math.hypot(px - ax - t * dx, py - ay - t * dy));
  }
  return least;
}

/** Points along an edge, in the same space as its anchors. */
export function edgePoints(kind: EdgeKind, sx: number, sy: number, from: FlowPosition, tx: number, ty: number, to: FlowPosition): number[] {
  if (kind === "straight") return [sx, sy, tx, ty];
  if (kind !== "bezier") return stepPoints(sx, sy, from, tx, ty, to, 24);
  const c1 = control(sx, sy, from, tx, ty, 1), c2 = control(tx, ty, to, sx, sy, 1);
  const points: number[] = [];
  for (let i = 0; i <= 12; i++) {
    const t = i / 12, u = 1 - t;
    points.push(u * u * u * sx + 3 * u * u * t * c1.x + 3 * u * t * t * c2.x + t * t * t * tx, u * u * u * sy + 3 * u * u * t * c1.y + 3 * u * t * t * c2.y + t * t * t * ty);
  }
  return points;
}
