/* The drawing, on a grid of 100 as wide as the ring. */
/* A hair inside the band, so the ends of a neck leave no edge on it. */
const BAND = { outer: 43.9, inner: 35.96 };
const BEAD = 8;
/** Radius of the liquid neck where the bead meets the band. */
const NECK = 7;
/** The box a drop is drawn in, at the top of the ring. The stylesheet lays it out with the same numbers. */
const BOX = { x: 36, y: 0, width: 28, height: 22 };
const STEPS = 8;

/**
 * A drop on the band with the liquid neck that joins them, as a `clip-path`:
 * the disc, and on each side the hollow a small circle leaves when it touches
 * both the disc and the edge of the band. The band is round, so a drop has the same
 * outline everywhere, so it is worked out once and then only turned.
 */
export function dropShape(size: number): string {
  const r = BEAD * size, neck = NECK * size;
  const half = (BAND.outer - BAND.inner) / 2, middle = (BAND.outer + BAND.inner) / 2;
  const far = Math.sqrt((r + neck) ** 2 - (half + neck) ** 2);
  const start = Math.atan2(half + neck, far);
  const top: [number, number][] = [];
  // From the edge of the band up the hollow, over the disc and down the other hollow.
  for (let i = 0; i <= STEPS; i++) {
    const angle = -Math.PI / 2 - (i / STEPS) * (Math.PI / 2 - start);
    top.push([far + neck * Math.cos(angle), half + neck + neck * Math.sin(angle)]);
  }
  const hollow = top.map(([x, y]): [number, number] => [-x, y]).reverse();
  for (let i = 1; i < STEPS * 2; i++) {
    const angle = start + (i / (STEPS * 2)) * (Math.PI - 2 * start);
    top.push([r * Math.cos(angle), r * Math.sin(angle)]);
  }
  top.push(...hollow);
  const outline = [...top, ...top.map(([x, y]): [number, number] => [x, -y]).reverse()];
  // From the flat strip the outline is worked out on, onto the ring.
  return `polygon(${outline.map(([x, y]) => {
    const angle = x / middle, at = middle + y;
    const px = 50 + at * Math.sin(angle), py = 50 - at * Math.cos(angle);
    return `${(((px - BOX.x) / BOX.width) * 100).toFixed(2)}% ${(((py - BOX.y) / BOX.height) * 100).toFixed(2)}%`;
  }).join(",")})`;
}
