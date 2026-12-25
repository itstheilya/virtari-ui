// How a frosted or clear face answers what lies behind it, so what sits on it stays readable.
// Ported from moerat's Liquid Glass (https://github.com/unzoid/liquid-glass, `core/adapt.ts` and
// `measure.frag.glsl` at 918891d, MIT: the notice is in glass-surface.tsx), its numbers as they
// stand. A reading of the page goes in; the face, a little changed, comes out:
//
// - `frosted` over text draws its tone towards the label's opposite and casts a deeper shadow;
//   over flat light it casts a fainter one.
// - `clear` has no tone of its own. Over bright content it takes a dark layer (up to 35%, more over
//   text) under light labels; over a flat light page the labels are dark and it needs none.

import type { GlassFace } from './engine'

/** What lies behind the glass, 0–1 each: its mean light, how much that varies, the bright share, how much fine detail there is (text), and the colour where its darkest and its brightest twentieth begin (`low…`, `high…`). */
export type GlassLevels = { luma: number; contrast: number; bright: number; detail: number; lowR: number; lowG: number; lowB: number; highR: number; highG: number; highB: number }

/** Seconds a reading takes to settle into the glass; how long the page must call for other labels before they change; and how long that takes. */
const SETTLE = { frosted: 0.29, clear: 0.55, hold: 0.35, fade: 0.5 }
/** The dark layer of clear glass, what text with bright strokes adds to it, and its frost over text (a deviation, px). */
const CLEAR = { dim: 0.35, busy: 0.25, frost: 3 }
const SHADOW = { text: 1.5, light: 0.5 }
/** The least a reading must change to be acted on: of any of its shares, of clear glass's layer, and of its frost. */
const STEP = { reading: 0.03, dim: 0.06, frost: 1 }
const GRID = 16
/** The picture is read at most this large (px a side). */
const READ = 384

const smooth = (from: number, to: number, x: number) => {
  const t = Math.min(1, Math.max(0, (x - from) / (to - from)))
  return t * t * (3 - 2 * t)
}
const busyOf = (levels: GlassLevels) => smooth(0.1, 0.4, levels.detail)

let reader: CanvasRenderingContext2D | null | undefined
/** Reads a box of a picture (px of that picture; `scale`: how many of them make a CSS px) over the colour that shows where it is empty. */
let printer: CanvasRenderingContext2D | null | undefined
/**
 * A number that stands for a picture of the page, read at `PRINT` px across: two pictures with the
 * same one look the same behind a glass. Null where the picture may not be read.
 */
const PRINT = 160
export function printOf(picture: HTMLCanvasElement): number | null {
  if (printer === undefined) printer = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  if (!printer) return null
  const scale = Math.min(1, PRINT / Math.max(picture.width, picture.height))
  const w = Math.max(1, Math.round(picture.width * scale))
  const h = Math.max(1, Math.round(picture.height * scale))
  if (printer.canvas.width !== w || printer.canvas.height !== h) {
    printer.canvas.width = w
    printer.canvas.height = h
  } else printer.clearRect(0, 0, w, h)
  printer.drawImage(picture, 0, 0, w, h)
  try {
    const data = new Uint32Array(printer.getImageData(0, 0, w, h).data.buffer)
    let print = 2166136261
    for (const pixel of data) print = Math.imul(print ^ pixel, 16777619)
    return print >>> 0
  } catch {
    return null
  }
}

export function readLevels(picture: HTMLCanvasElement, box: { x: number; y: number; w: number; h: number }, scale: number, fill: string): GlassLevels | null {
  if (reader === undefined) reader = document.createElement('canvas').getContext('2d', { willReadFrequently: true })
  // Points 1.5 CSS px apart tell text from colour: the box keeps its CSS size, unless it is huge.
  const w = Math.max(2, Math.min(READ, Math.round(box.w / scale)))
  const h = Math.max(2, Math.min(READ, Math.round(box.h / scale)))
  if (!reader) return null
  if (reader.canvas.width < w || reader.canvas.height < h) {
    reader.canvas.width = Math.max(reader.canvas.width, w)
    reader.canvas.height = Math.max(reader.canvas.height, h)
  }
  reader.fillStyle = fill
  reader.fillRect(0, 0, w, h)
  reader.drawImage(picture, box.x, box.y, box.w, box.h, 0, 0, w, h)
  let data: Uint8ClampedArray
  try {
    data = reader.getImageData(0, 0, w, h).data
  } catch {
    return null // (An image from another site: the page may draw it, not read it.)
  }
  const at = (x: number, y: number) => {
    const i = (Math.min(h - 1, y) * w + Math.min(w - 1, x)) * 4
    return (0.2126 * data[i] + 0.7152 * data[i + 1] + 0.0722 * data[i + 2]) / 255
  }
  let sum = 0
  let squares = 0
  let bright = 0
  let detail = 0
  const lights: [number, number][] = []
  for (let y = 0; y < GRID; y++) {
    for (let x = 0; x < GRID; x++) {
      // A fixed jitter in each cell keeps the grid from locking onto lines of text.
      const a = Math.abs(Math.sin(x * 12.9898 + y * 78.233) * 43758.5453) % 1
      const b = Math.abs(Math.sin(x * 39.3468 + y * 11.135) * 43758.5453) % 1
      const px = Math.floor(((x + a) / GRID) * w)
      const py = Math.floor(((y + b) / GRID) * h)
      const l = at(px, py)
      // (1.5 px on: halfway between the next two.)
      detail += Math.abs((at(px + 1, py) + at(px + 2, py)) / 2 - l) + Math.abs((at(px, py + 1) + at(px, py + 2)) / 2 - l)
      sum += l
      lights.push([l, (Math.min(h - 1, py) * w + Math.min(w - 1, px)) * 4])
      squares += l * l
      bright += l >= 0.6 ? 1 : 0
    }
  }
  const n = GRID * GRID
  // Behind frost the page is pictured coarser than it is, and strokes a few px apart have run
  // together there by about as much.
  const coarse = Math.min(2, Math.max(1, 1 / scale))
  const luma = sum / n
  // (By the light the eye sees, not the luma: a pure red is far brighter than a grey of its luma.)
  const seenAt = (i: number) => 0.2126 * linear(data[i] / 255) + 0.7152 * linear(data[i + 1] / 255) + 0.0722 * linear(data[i + 2] / 255)
  for (const one of lights) one[0] = seenAt(one[1])
  lights.sort((a, b) => a[0] - b[0])
  const low = lights[Math.floor(n * 0.05)][1]
  const high = lights[Math.floor(n * 0.95)][1]
  return {
    luma,
    contrast: Math.min(1, 2 * Math.sqrt(Math.max(0, squares / n - luma * luma))),
    bright: bright / n,
    detail: Math.min(1, (2 * detail * coarse) / n),
    lowR: data[low] / 255,
    lowG: data[low + 1] / 255,
    lowB: data[low + 2] / 255,
    highR: data[high] / 255,
    highG: data[high + 1] / 255,
    highB: data[high + 2] / 255,
  }
}

const clearLook = (levels: GlassLevels) => {
  const busy = busyOf(levels)
  // (The bright share counts twice: white text on black needs the layer too.)
  const dim = CLEAR.dim * smooth(0.3, 0.75, Math.max(levels.luma, 2 * levels.bright)) + CLEAR.busy * busy * smooth(0.03, 0.2, levels.bright)
  return { dim, frost: CLEAR.frost * busy }
}

/** Dark labels on clear glass over a flat, light page; light ones over anything else. It keeps what it has near the line between the two. */
const toneOver = (levels: GlassLevels, was: 'light' | 'dark') =>
  was === 'light' ? (levels.luma < 0.6 || levels.contrast > 0.32 ? 'dark' : 'light') : levels.luma > 0.7 && levels.contrast < 0.22 ? 'light' : 'dark'

/** One glass's answer to its page: it is told what it reads, steps on the engine's frame, and changes a face. */
export function createAdapting(clear: boolean, dark: boolean) {
  let target: GlassLevels | null = null
  let shown: GlassLevels | null = null
  let tone: 'light' | 'dark' = dark ? 'dark' : 'light'
  let labels = dark ? 1 : 0
  let calling = 0
  const matters = (next: GlassLevels) => {
    if (!target) return true
    if (!clear) return (Object.keys(next) as (keyof GlassLevels)[]).some((key) => Math.abs(next[key] - target![key]) > STEP.reading)
    const [now, then] = [clearLook(target), clearLook(next)]
    return toneOver(next, tone) !== toneOver(target, tone) || Math.abs(then.dim - now.dim) >= STEP.dim || Math.abs(then.frost - now.frost) >= STEP.frost
  }
  return {
    /** Takes a reading; whether the glass has something to do about it. */
    read: (levels: GlassLevels) => {
      if (!matters(levels)) return false
      target = levels
      return true
    },
    /** Whether it still moves. `still`: no motion, it takes what it read at once. */
    step: (dt: number, still: boolean) => {
      if (!target) return false
      const first = !shown
      let moving = false
      if (!shown || still) shown = target
      else if (shown !== target) {
        const k = 1 - Math.exp(-Math.min(dt, 0.1) / (clear ? SETTLE.clear : SETTLE.frosted))
        const next = { ...shown }
        for (const key of Object.keys(next) as (keyof GlassLevels)[]) next[key] += (target[key] - next[key]) * k
        moving = (Object.keys(next) as (keyof GlassLevels)[]).some((key) => Math.abs(next[key] - target![key]) > 0.004)
        shown = moving ? next : target
      }
      if (clear) {
        const wanted = toneOver(target, tone)
        calling = wanted === tone ? 0 : calling + dt
        // (The first reading decides at once: nothing was shown before it.)
        if (wanted !== tone && (first || still || calling >= SETTLE.hold)) {
          tone = wanted
          calling = 0
        }
        const to = tone === 'dark' ? 1 : 0
        labels = first || still ? to : labels < to ? Math.min(to, labels + dt / SETTLE.fade) : Math.max(to, labels - dt / SETTLE.fade)
        moving ||= labels !== to || calling > 0
      }
      return moving
    },
    /** The labels' tone on clear glass, once it has read the page. (On frosted glass it is the glass's own.) */
    tone: () => (clear && target ? tone : null),
    /** `called`: the labels a strong colour of the glass calls for, whatever is behind it (`labelsOn`). */
    apply: (face: GlassFace, called: 'light' | 'dark' | null = null) => {
      if (!shown) return
      const busy = busyOf(shown)
      if (clear) {
        const look = clearLook(shown)
        face.frost = Math.max(face.frost ?? 0, Math.round(look.frost / 1.5) * 1.5)
        const light = called ? (called === 'light' ? 1 : 0) : labels
        face.dim = look.dim * light * light * (3 - 2 * light)
        return
      }
      const veil = Math.round(busy * 12) / 64
      face.lift = face.lift * (1 - veil) + ((called ? called === 'light' : dark) ? 0 : veil)
      face.gain *= 1 - veil
      face.curve *= 1 - veil
      face.saturation *= 1 - veil
      const flat = shown.luma * (1 - busy) * (1 - smooth(0.1, 0.4, shown.contrast))
      face.shadow = { ...face.shadow, alpha: Math.min(1, face.shadow.alpha * (1 + SHADOW.text * busy) * (1 - SHADOW.light * smooth(0.6, 0.95, flat))) }
    },
  }
}

/** A share of light (0–1) as CSS writes it, to the light itself, and back. */
const linear = (c: number) => (c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4)

/**
 * What keeps text readable on the glass over a strong colour (4.5:1 for the theme's text, muted
 * text too): what shows through may not be brighter to the eye than `dark` under light text, nor
 * darker than `light` under dark text (relative luminance, 0–1).
 */
export const LEGIBLE = { dark: 0.09, light: 0.36 }
/** How bright a colour behind the glass comes out of a face: each channel toned as the face tones light, `lift + c × (gain − curve × luma)`, then its saturation. */
function through(face: Pick<GlassFace, 'lift' | 'gain' | 'curve' | 'saturation'>, r: number, g: number, b: number, lift = face.lift) {
  const luma = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const by = face.gain - face.curve * luma
  const grey = lift + luma * by
  const out = (c: number) => linear(Math.min(1, Math.max(0, grey + (lift + c * by - grey) * face.saturation)))
  return 0.2126 * out(r) + 0.7152 * out(g) + 0.0722 * out(b)
}
/** How much darker a dark face must be (`dim`, 0–1), or how much more a light one must be lifted, over what was read. */
export function legible(face: Pick<GlassFace, 'dark' | 'lift' | 'gain' | 'curve' | 'saturation'>, levels: GlassLevels) {
  if (face.dark) {
    // (The face darkens what it gathers before it tones it, so the share is searched for.)
    const at = (dim: number) => through(face, levels.highR * (1 - dim), levels.highG * (1 - dim), levels.highB * (1 - dim))
    if (at(0) <= LEGIBLE.dark) return { dim: 0, lift: 0 }
    let none = 0
    let all = 1
    for (let i = 0; i < 7; i++) {
      const half = (none + all) / 2
      if (at(half) > LEGIBLE.dark) none = half
      else all = half
    }
    return { dim: all, lift: 0 }
  }
  let lift = 0
  for (let i = 0; i < 8 && through(face, levels.lowR, levels.lowG, levels.lowB, face.lift + lift) < LEGIBLE.light; i++) lift += 0.04
  return { dim: 0, lift }
}
/** The same for glass with no face, only a cover of its own colour (`tint`: black or white, or a dye): how much of it the brightest, or the darkest, part behind it needs. */
export function legibleCover(levels: GlassLevels, dark: boolean, tint?: readonly [number, number, number]) {
  const [r, g, b] = dark ? [levels.highR, levels.highG, levels.highB] : [levels.lowR, levels.lowG, levels.lowB]
  const to = tint ?? (dark ? [0, 0, 0] : [1, 1, 1])
  // Text on dyed glass has the dye's own hue, so it is less far from it than black or white is.
  const need = tint ? { dark: LEGIBLE.dark * 0.8, light: LEGIBLE.light * 1.35 } : LEGIBLE
  const at = (cover: number) => {
    const mixed = (c: number, i: 0 | 1 | 2) => linear(c + (to[i] - c) * cover)
    return 0.2126 * mixed(r, 0) + 0.7152 * mixed(g, 1) + 0.0722 * mixed(b, 2)
  }
  const reads = (cover: number) => (dark ? at(cover) <= need.dark : at(cover) >= need.light)
  if (reads(0)) return 0
  let none = 0
  let all = 1
  for (let i = 0; i < 7; i++) {
    const half = (none + all) / 2
    if (reads(half)) all = half
    else none = half
  }
  return all
}
