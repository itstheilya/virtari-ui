/* Generated from packages/shaders-core/src. Do not edit. */
/**
 * Fine film grain as a repeating square of RGBA pixels: black or white, with
 * the amount in alpha. Draw it at one tile pixel per screen pixel.
 *
 * Plain random pixels clump into visible blotches. Taking the average of the
 * neighbors away leaves only the finest detail, so it reads as texture.
 */
export function grainTile(size = 128): Uint8ClampedArray {
  let state = 0x9e3779b9;
  const random = () => {
    state = (state + 0x6d2b79f5) | 0;
    let v = Math.imul(state ^ (state >>> 15), 1 | state);
    v = (v + Math.imul(v ^ (v >>> 7), 61 | v)) ^ v;
    return ((v ^ (v >>> 14)) >>> 0) / 4294967296;
  };
  const raw = Float32Array.from({ length: size * size }, () => random() + random() - 1);
  const at = (x: number, y: number) => raw[((y + size) % size) * size + ((x + size) % size)]!;
  const out = new Uint8ClampedArray(size * size * 4);
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      let around = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) around += at(x + i, y + j);
      const value = at(x, y) - around / 9, place = (y * size + x) * 4;
      out[place] = out[place + 1] = out[place + 2] = value > 0 ? 255 : 0;
      out[place + 3] = Math.min(255, Math.abs(value) * 255);
    }
  }
  return out;
}
