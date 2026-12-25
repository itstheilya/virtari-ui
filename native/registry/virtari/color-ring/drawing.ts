import { BAND, BEAD, GRID, NECK, PIECES } from "./ColorRing.tokens";

const MID = GRID / 2;
/** A point on the grid by its distance from the middle and its angle, clockwise from the top. */
const polar = (r: number, degrees: number) => {
  const angle = (degrees * Math.PI) / 180;
  return `${(MID + r * Math.sin(angle)).toFixed(2)} ${(MID - r * Math.cos(angle)).toFixed(2)}`;
};

/** The band as pieces of one color each. A piece reaches a little under the next one, so no gap shows between them. */
export const PIECE_PATHS = Array.from({ length: PIECES }, (_, i) => {
  const size = 360 / PIECES, from = i * size, to = from + size * (i === PIECES - 1 ? 1 : 1.4);
  return {
    hue: from + size / 2,
    d: `M${polar(BAND.outer, from)}A${BAND.outer} ${BAND.outer} 0 0 1 ${polar(BAND.outer, to)}L${polar(BAND.inner, to)}A${BAND.inner} ${BAND.inner} 0 0 0 ${polar(BAND.inner, from)}Z`,
  };
});

/**
 * A drop on the band at the top of the ring, with the liquid neck that joins
 * them: the disc, and on each side the hollow a small circle leaves when it
 * touches both the disc and the edge of the band.
 */
export function dropPath(size: number): string {
  const r = BEAD.r * size, half = (BAND.outer - BAND.inner) / 2, middle = (BAND.outer + BAND.inner) / 2;
  const neck = NECK * size;
  const far = Math.sqrt((r + neck) ** 2 - (half + neck) ** 2);
  const start = Math.atan2(half + neck, far);
  /** From the flat strip the shape is worked out on, onto the ring. */
  const bend = (x: number, y: number) => polar(middle + y, (x / middle) * (180 / Math.PI));
  const steps = 8;
  // From the edge of the band up the hollow to the disc.
  const hollow = Array.from({ length: steps + 1 }, (_, i) => {
    const angle = -Math.PI / 2 - (i / steps) * (Math.PI / 2 - start);
    return [far + neck * Math.cos(angle), half + neck + neck * Math.sin(angle)] as const;
  });
  const cap = Array.from({ length: steps * 2 + 1 }, (_, i) => {
    const angle = start + (i / (steps * 2)) * (Math.PI - 2 * start);
    return [r * Math.cos(angle), r * Math.sin(angle)] as const;
  });
  const top = [...hollow, ...cap, ...hollow.map(([x, y]) => [-x, y] as const).reverse()];
  const outline = [...top, ...top.map(([x, y]) => [x, -y] as const).reverse()];
  return `M${outline.map(([x, y]) => bend(x, y)).join("L")}Z`;
}
