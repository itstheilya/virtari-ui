/**
 * The corner of a part that lies `gap` inside another: the outer corner less the gap, so both curves share
 * one centre. `gap` is everything between the two edges, border and padding. It is never negative.
 *
 * When the gap is as large as the corner, the two curves no longer meet the eye together and there is nothing
 * to follow. Pass the part's own role as `own` for that case, or it is square. The result is never rounder than
 * the outer corner.
 */
export const innerRadius = (outer: number, gap: number, own = 0): number => Math.min(outer, Math.max(own, outer - gap, 0));
