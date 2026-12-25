// One piece of liquid glass on any positioned element: a button, a card, a bar.
//
// `createGlassLayer(host)` puts a canvas in the host, behind its content, and draws the glass
// there. The host keeps its own CSS look until the first frame has been drawn; then it carries
// `data-vds-glass-ready` and its own fill, border and shadow step aside. Without WebGL2 nothing
// changes. Clear glass also sets `data-vds-glass-tone` ("light" or "dark") for the text on it.
//
// Notices: THIRD_PARTY_NOTICES.md.

import { drawAround, drawDom } from './page-picture'
import {
  BUD,
  DESIGN_HEIGHT,
  PULL,
  SPRINGS,
  clamp,
  cohesionSoftness,
  getGlassEngine,
  lerp,
  mixRgb,
  rgbCss,
  smooth,
  stepSpring,
  surfaceColorOf,
  type GlassView,
  type Rgb,
  type Spring,
} from './engine'
import { createAdapting, legible, legibleCover, printOf, readLevels, type GlassLevels } from './adapt'
import { FROSTED, faceOf, frameOf, labelsOn, type GlassLook, type GlassSurface } from './face'

/** `clear` bends the page behind it. `tinted` is painted in the host's own CSS background colour. */
export type GlassMaterial = 'clear' | 'tinted'
/** A child marked `data-vds-glass-drop`: apart from the body, or melted into it. */
export type GlassDroplet = 'none' | 'apart' | 'merged'

/**
 * Fine-tuning of the glass. Read on every frame: changing a value redraws the glass without
 * rebuilding it, so it can follow a slider. Colours and frost apply to clear glass.
 */
export type GlassOptics = {
  /** Tint colour, any CSS colour. Default: white on a light page, black on a dark one. */
  tintColor?: string
  /** A line just inside the rim: its colour, opacity (0–1, default 0: none) and width in px (default 1). */
  borderColor?: string
  borderAlpha?: number
  borderWidth?: number
  /** An outline on the very edge of clear glass, outside that line: its colour (default black), opacity (0–1, default 0: none) and width in px (default 1). */
  outlineColor?: string
  outlineAlpha?: number
  outlineWidth?: number
  /** With `blur`: how much of the frost shows over the sharp bend (0–1, default 1). */
  frostMix?: number
  /** With `blur`: × the frost at the rim, where the glass bends (default 1). */
  frostEdge?: number
  /** Saturation of what shows through the glass (default 1; 1.5 = more vivid, 0 = grey). */
  saturation?: number
  /** Without frost: blur of the clear glass in its middle and at its rim, in mip levels (default 0.35 and 2.2). */
  clearBlur?: number
  clearBlurEdge?: number
  /** The bend at the rim, × the kit's own (default 1). */
  refraction?: number
  /**
   * How the rim bends. `edge` (default): along the rim, as deep as the bevel. `radial`: towards
   * the centre, by 6.5% of the viewport × `refraction`, over half the glass (`bendCurve`: how
   * fast, `bendDepth`: how far). `bezel`: straight in from the rim.
   * `bendDepth` is then the bevel's width as a share of half the
   * shorter side (1 is a dome; default 0.3 of the shorter side, 36px at most), `refraction` the
   * bend as a share of that width (default 2; below 0 it bends the other way), `dispersion` the
   * split of the colours (default 0.6) and `zoom` how much the middle magnifies; `bendCurve` and
   * `magnify` are unused.
   */
  bendMode?: 'edge' | 'radial' | 'bezel'
  /** × how far in from the rim the bend reaches (default 1). */
  bendDepth?: number
  /** How sharply the bend falls off from the rim inwards, an exponent (default 1.6; higher = tighter to the rim). */
  bendCurve?: number
  /** Colour split at the rim (default 0.12). */
  dispersion?: number
  /** Magnification of the middle (default 0). */
  magnify?: number
  /** With `bendMode: 'bezel'`: how many times larger the glass shows what is behind it, about its centre (default 1). */
  zoom?: number
  /** The frame of a frosted Card on this glass: the light on its rim, the dark line outside it, and corners that ease into the edges (default false). */
  frame?: boolean
  /** With `bendMode: 'bezel'`: the light on the rim, 0–1 (default 0): a white line 1.2px wide, lit from the upper left and, as its echo, the lower right. */
  rimShine?: number
  /** Light on the glass, all of it (default 1). */
  light?: number
  /** × the rim light (default 1) and × its line's thickness (default 1). */
  rim?: number
  rimWidth?: number
  /** × the width of the bevel that shades the rim (default 1). */
  bevel?: number
  /** × the fresnel glow, inner shading, top reflection and warm caustic (each default 1). */
  fresnel?: number
  inner?: number
  reflection?: number
  caustic?: number
  /** Clear glass: × what the rim mirrors of the page around it, where a colourful neighbour lights the rim that faces it (default 1, 0 = nothing). Tinted glass mirrors nothing. */
  mirror?: number
  /** `false`: a press lights nothing in this glass, where another glass over it takes that light (GlassTabBar's lens). Default true. */
  pointerLight?: boolean
  /** The rim light leans towards the cursor (default true). */
  cursorLight?: boolean
  /** The drop shadow: × its strength, softness and offset (each default 1). */
  shadow?: number
  shadowSoftness?: number
  shadowOffset?: number
  /** `true`: the drop shadow begins right at the glass's edge, as a card's does. By default it comes up a little way off the edge. */
  shadowFlush?: boolean
  /** Dark glass (on a dark page): its own tint cover (in place of `tint`), tint colour (in place of black; `tintColor` still wins) and rim line. Unset values follow the rest. */
  dark?: { tint?: number; tintColor?: string; borderColor?: string; borderAlpha?: number; outlineColor?: string; outlineAlpha?: number }
}

/** What a layer may be told again while it lives: read on every frame, so a change redraws and never rebuilds. */
export type GlassLayerTuning = {
  surface?: GlassSurface | 'clear'
  look?: GlassLook
  darkSurface?: GlassSurface
  floating?: boolean
  droplet?: GlassDroplet
  tint?: number
  blur?: number
  /** Clear glass over text: the tint and blur it settles into, so its own label stays readable. */
  overText?: { tint: number; blur: number }
  pulseHold?: number
  restHeight?: number
  optics?: GlassOptics
}
export type GlassLayerOptions = GlassLayerTuning & {
  material?: GlassMaterial
  backdrop?: string
  live?: boolean
  slack?: number | { x?: number; y?: number; fixedWidth?: boolean }
  except?: string
  trigger?: string
  /** Swell under the pointer and grow when pressed: a button. `false`: a surface that holds still. */
  swell?: boolean
  flash?: number
  /** A held pointer pulls it a little way, stretched like gel. */
  pull?: boolean
  /**
   * The host cuts off what reaches past it (`overflow: hidden`) only to round its corners: it may
   * stop, so the glass keeps its rim and its shadow. A host that scrolls its own content is never opened.
   */
  open?: boolean
  /** Drawn this far before it comes into view (an IntersectionObserver margin), so that a scroll meets it ready. */
  ahead?: string
}
export type GlassLayer = {
  host: HTMLElement
  canvas: HTMLCanvasElement
  update: (tuning: GlassLayerTuning) => void
  /** The glass answers once, as if hovered and pressed for a moment. */
  pulse: () => void
  refresh: () => void
  destroy: () => void
}

/** Size of the hover/press response. Matches the kit's Button. */
const PRESS_SCALE = 1.08
const HOVER_SCALE = 1.04
const HOVER_GROW = 0.08
const MAX_GROW_PX = 6
/** Gap between the separated droplet and the body, as a share of the height. */
const DROPLET_GAP = 0.25
const lightOf = new WeakMap<Element, () => void>()
/**
 * Lights the glass layer of this host once, at its centre, with no press behind it: for glass
 * that has landed by itself (an item that has opened). A button takes the light of a press, a
 * surface the soft light of a choice (the engine's rule, above GLOW). Nothing where there is no glass.
 */
export const lightGlass = (host: Element) => lightOf.get(host)?.()

const stretchOf = new WeakMap<Element, (sx: number, sy: number, most: number) => void>()
/**
 * Tells the glass of `host` that its owner has stretched it (a CSS `scale` of `sx` by `sy`): the
 * glass undoes the stretch on its canvas and draws it itself, so its ends stay round. `most`: the
 * furthest it is ever stretched, a room the canvas keeps for good, so call it once (`1, 1`)
 * before the first stretch. Call it on the engine's frame (`engine.drive`), after writing the
 * host's style.
 */
export const stretchGlass = (host: Element, sx: number, sy: number, most: number) => stretchOf.get(host)?.(sx, sy, most)

/** From this many device px on, a glass is large: a new picture of the page is compared with the last one before it is drawn. */
const LARGE = 100_000
/**
 * Text behind clear glass gets in the way of the glass's own label: there it takes GlassCard's
 * cover and frost, and `in` / `out` are how fast it does and lets go (per second). It lets go
 * `after` ms without a line behind it: between two paragraphs that scroll by it stays covered.
 */
const OVER_TEXT = { tint: 0.85, blur: 3, in: 14, out: 7, after: 500 }

/** Glass that answers its page (GlassLook.adaptive) reads it at most this often, in ms. */
const READ_EVERY = 200

/**
 * The page behind is the other tone (a dark picture on a light page): the glass takes that tone,
 * so what is written on it stays readable. Light glass turns dark under `dark` of mean light, dark
 * glass turns light over `light`; between the two it keeps what it has.
 */
const FLIP = { dark: 0.2, light: 0.66, back: 0.45 }

/** How many glasses lie beside a child of this element (see `beside`). */
const mounts = new WeakMap<Element, number>()

/** The nearest box that scrolls what is in it, the part too. None if a box in between cuts the part off, or the part is fixed to the screen. */
function scrollerOf(part: Element): Element | null {
  for (let at: Element | null = part; at && at !== document.documentElement; ) {
    const position: string = getComputedStyle(at).position
    if (position === 'fixed') return null
    const up: Element | null = position === 'absolute' ? ((at as HTMLElement).offsetParent ?? document.documentElement) : at.parentElement
    if (!up || up === document.documentElement || up === document.body) return document.documentElement
    const style = getComputedStyle(up)
    const flow = style.overflowX + ' ' + style.overflowY
    if (/auto|scroll/.test(flow)) return up
    if (/hidden|clip/.test(flow)) return null
    at = up
  }
  return null
}
/** How far the content of a box that scrolls reaches without the canvases in it. Read at most five times a second: it costs a layout. */
const owns = new WeakMap<Element, { at: number; width: number; height: number }>()
function ownSize(box: Element) {
  const now = performance.now()
  const known = owns.get(box)
  if (known && now - known.at < 200) return known
  box.setAttribute('data-vds-glass-measure', '')
  const size = { at: now, width: box.scrollWidth, height: box.scrollHeight }
  box.removeAttribute('data-vds-glass-measure')
  owns.set(box, size)
  return size
}
/** A CSS `background-image` that paints nothing: none, or gradients whose every colour is transparent. */
const paintsNothing = (image: string) => {
  if (image === 'none') return true
  if (/url\(|image-set\(|element\(|cross-fade\(/.test(image)) return false
  const colours = image.match(/(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|transparent/g)
  return !!colours && colours.every((c) => c === 'transparent' || /(?:,|\/)\s*0(?:\.0+)?%?\s*\)$/.test(c))
}

/** A pulse: the glass swells as if hovered and pressed for this long (seconds, unless `pulseHold` says otherwise), then lets go. */
const PULSE = 0.16
/** A droplet melting in: the glass nods once it is this far in (0–1 of the way out). */
const NOD_AT = 0.15
/** Already hovered, its hover swell is at rest: the pulse pushes its width and height instead (per second). */
const PULSE_KICK = { x: 24, y: 20 }
/**
 * During a pulse the content stretches with the glass, each way by this much of what the pulse
 * adds to the glass's swell that way (`--vds-glass-bend`). It comes in and fades at these rates (per second).
 * Held swollen, the content does not stay stretched: it evens out at `even`, and as the glass
 * lets go it follows at `back` (per second).
 */
const PULSE_BEND = { amount: 0.5, in: 30, out: 5, even: 4, back: 12 }

/**
 * Glass with room in its picture of the page (`slack`) that has come to rest away from where
 * the picture was taken takes one where it now is, `after` ms after it was last drawn. A
 * picture of the page is the most a frame of glass can cost, so none is taken while any such
 * glass still moves (a tile that has come to rest waits for the others), and no two glasses
 * take theirs on the same frame: `apart` ms lie between one and the next.
 */
const SETTLE = { after: 120, apart: 50 }
/** When the next of those pictures may be taken, and when glass with room in its picture last moved. */
let settleFrom = 0
let movedAt = 0
/**
 * Asks for a picture of the page once things have come to rest (SETTLE): `take` runs when no
 * glass with room in its picture still moves and no other glass has just taken its own. `hold`
 * is given the timer each time one is set, and 0 once `take` has run: clear it to call the
 * picture off. (GlassPopup's surfaces ask through it too: one queue for the page.)
 */
export function whenSettled(hold: (timer: number) => void, take: () => void) {
  const settle = () => {
    const wait = Math.max(settleFrom, movedAt + SETTLE.after) - performance.now()
    if (wait > 0) return hold(window.setTimeout(settle, wait))
    settleFrom = performance.now() + SETTLE.apart
    hold(0)
    take()
  }
  hold(window.setTimeout(settle, SETTLE.after))
}
/**
 * Glass that grows frame by frame (`slack`: an accordion's tile opening) grows its canvas by this
 * many px at a time, not on every frame. The spare rows lie above the glass, clear: room above
 * the start of a page is never scrolled to, and the pictures are anchored at the canvas's bottom.
 */
const GROW = 24
/**
 * The same for glass that grows sideways (an accordion's pill opening into its card): its
 * canvas's width goes in steps of this many px, spare on the right. Glass that never changes
 * width says `slack.fixedWidth`: at the edge of a screen, iOS counts the spare columns into the
 * page's width, and the page could be dragged sideways.
 */
const GROW_WIDE = 128

/** More things than this that may move by themselves are not followed one by one: the glass takes a new picture on each frame of a scroll. */
const LOOSE = 12
/** Where an element stands from the glass, its size and its own transform; null while an animation runs on it. */
type Stance = { x: number; y: number; w: number; h: number; turn: string } | null
const stanceOf = (el: Element, x: number, y: number): Stance => {
  if (!el.isConnected || el.getAnimations().some((a) => a.playState === 'running')) return null
  const b = el.getBoundingClientRect()
  const { transform = '', translate = '', rotate = '', scale = '' } = (el as HTMLElement).style ?? {}
  return { x: b.left - x, y: b.top - y, w: b.width, h: b.height, turn: `${transform}|${translate}|${rotate}|${scale}` }
}
const standsAs = (a: Stance, b: Stance) =>
  !!a && !!b && a.turn === b.turn && Math.abs(a.x - b.x) < 0.05 && Math.abs(a.y - b.y) < 0.05 && Math.abs(a.w - b.w) < 0.05 && Math.abs(a.h - b.h) < 0.05

type State = {
  droplet: GlassDroplet
  tint: number
  blur: number
  covers: boolean
  overText: { tint: number; blur: number }
  optics?: GlassOptics
  restHeight?: number
  surfaced: Exclude<GlassSurface, 'liquid'> | 'clear' | null
  surfacedDark: GlassSurface | 'clear' | null
  floating: boolean
  amount: number
  dye: string
  adaptive: boolean
  squircle: boolean
  pulseHold?: number
}

function stateOf(material: GlassMaterial, t: GlassLayerTuning): State {
  const kind = t.surface ?? 'liquid'
  const surfaced = material === 'clear' && kind !== 'liquid' ? kind : null
  const looked = surfaced === 'frosted' || surfaced === 'clear' ? t.look : undefined
  return {
    droplet: t.droplet ?? 'none',
    tint: t.tint ?? 0.6,
    blur: t.blur ?? 0,
    // Over text the glass covers more, unless its owner says how much (see OVER_TEXT).
    covers: !surfaced && (!!t.overText || (t.tint === undefined && t.blur === undefined && t.optics?.dark?.tint === undefined)),
    overText: t.overText ?? OVER_TEXT,
    optics: t.optics,
    restHeight: t.restHeight,
    surfaced,
    surfacedDark: surfaced && (t.darkSurface ?? surfaced),
    floating: t.floating ?? false,
    amount: looked?.amount ?? 0.5,
    dye: looked?.color ?? '',
    adaptive: !!looked?.adaptive,
    squircle: !!looked,
    pulseHold: t.pulseHold,
  }
}

/** Puts glass on `host`. Null where WebGL2 is missing: the host keeps its CSS look. */
export function createGlassLayer(host: HTMLElement, options: GlassLayerOptions = {}): GlassLayer | null {
  const { material = 'clear', backdrop, live = false, slack = 0, except, trigger, swell = true, flash = 0, pull = true } = options
  const engine = getGlassEngine()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!engine || !ctx) return null
  canvas.setAttribute('aria-hidden', 'true')
  canvas.setAttribute('data-vds-glass-canvas', '')
  // An input cannot hold a canvas: its glass lies beside it in its parent, under it.
  const alongside = host instanceof HTMLInputElement || host instanceof HTMLTextAreaElement || host instanceof HTMLSelectElement
  const mount = alongside ? host.parentElement : host
  if (!mount) return null
  // Under everything the host draws itself at z-index -1 (a selection indicator).
  canvas.style.cssText = 'position:absolute;z-index:-2;max-width:none;zoom:1;pointer-events:none;width:0;height:0'
  if (alongside) {
    mount.insertBefore(canvas, host)
    mounts.set(mount, (mounts.get(mount) ?? 0) + 1)
    mount.setAttribute('data-vds-glass-mount', '')
  } else host.append(canvas)
  // What the host needs to carry glass is CSS on these words (index.css): `static` gives the canvas
  // a box to be placed in, `open` lifts a clip that only rounds corners, `beside` marks an input.
  {
    const made = getComputedStyle(host)
    const clips = made.overflowX !== 'visible' || made.overflowY !== 'visible'
    const scrolls = /auto|scroll/.test(made.overflowX + made.overflowY)
    // A host whose glass is made again is positioned only because this word is on it already.
    const unplaced = made.position === 'static' || !!host.dataset.vdsGlass?.split(' ').includes('static')
    host.dataset.vdsGlass = [alongside ? 'beside' : '', !alongside && unplaced ? 'static' : '', options.open && clips && !scrolls ? 'open' : ''].filter(Boolean).join(' ')
  }
  let tuning: GlassLayerTuning = options
  let state = stateOf(material, tuning)
  const roomX = Math.max(0, typeof slack === 'number' ? slack : (slack.x ?? 0))
  const roomY = Math.max(0, typeof slack === 'number' ? slack : (slack.y ?? 0))
  const fixedWidth = typeof slack === 'object' && !!slack.fixedWidth

  const clear = material === 'clear'
  let w = 0
  let h = 0
  /** The host's own size, which its glass has unless it is `inside`. */
  let ow = 0
  /**
   * The host cuts off what reaches past its padding box (it scrolls, or clips for good): the
   * glass is that box and its canvas is no larger, so nothing of it is cut and it adds nothing
   * to scroll. `skew`: the middle of that box from the middle of the host.
   */
  let inside = false
  let skewX = 0
  let skewY = 0
  /** Inside a host that scrolls: the canvas is `sticky`, so the browser holds it still as the content goes by. */
  let pinned = false
  /** Its sticky insets: the browser measures them to the canvas's margin edge, which lies this far in. */
  let scroller: Element | null = null
  let pinX = 0
  let pinY = 0
  /** The tone the page behind calls for, when it is not the page's own (FLIP). */
  let flipped: 'light' | 'dark' | null = null
  /** What the glass last read behind itself. */
  let seen: GlassLevels | null = null
  /** The theme around the host is a dark one. */
  let darkTheme = false
  /** The `data-theme` this glass has put on its host (see `setTone`). */
  let themed: 'light' | 'dark' | null = null
  /** Where the glass begins on screen, measured about the host's middle as if the host were not scaled. */
  const placeOf = (r: DOMRect) => {
    const g = ow > 0 ? r.width / ow : 1
    return { x: r.left + r.width / 2 + skewX * g - w / 2, y: r.top + r.height / 2 + skewY * g - h / 2 }
  }
  let hasDroplet = false
  /** The host's own corner radius in px; null = a pill. */
  let corner: number | null = null
  /** Its four corners where they differ (top left, top right, bottom right, bottom left), in px; null = all `corner`. */
  let corners: [number, number, number, number] | null = null
  let surface: Rgb = [1, 1, 1]
  // Colours come from the host's own CSS (rest, hover, selected…) and cross-fade.
  let color: [Rgb, Rgb] = [
    [1, 1, 1],
    [1, 1, 1],
  ]
  let border: [Rgb, Rgb] | null = null
  /** Clear glass: opacity of the optional rim line (GlassOptics). */
  let borderAlpha = 1
  /** Clear glass: the optional outline on its very edge (GlassOptics). */
  let outline: { color: Rgb; alpha: number } | null = null
  /** Clear glass: the tint ended up dark (optics.dark applies). */
  let darkGlass = false
  /** The colour the host's CSS dyes clear glass in (`--vds-glass-tint`), when it does. */
  let tinted: Rgb | undefined
  /** Coloured glass (GlassLook.color), as the engine takes it. */
  let dyed: { color: Rgb; alpha: number } | undefined
  let colorT = 1
  let unpaintable = false
  let sampled = false
  let pressed = false
  let hovered = false
  let ready = false
  const page = {
    canvas: document.createElement('canvas'),
    ctx: null as CanvasRenderingContext2D | null,
    key: '',
    at: 0,
    stale: true,
    /** The surface colour the picture was last filled with. */
    fill: '',
    /** What the picture of a large glass shows, as one number (printOf). */
    print: null as number | null,
    // Where the glass and the page were when the picture was taken, and what the walk found:
    // elements pinned to the viewport, and whether everything else can scroll as one piece.
    size: '',
    lx: 0,
    ly: 0,
    sx: 0,
    sy: 0,
    pinned: [] as Element[],
    /** Those of them the glass touched when the picture was taken, the only ones painted into it, and where, measured from the glass's place then. */
    painted: [] as Element[],
    pins: [] as { left: number; top: number; right: number; bottom: number }[],
    rigid: false,
    /** What may move by itself in the picture, and how it stood then: while each still stands so, it scrolls with the rest. */
    loose: [] as { el: Element; stood: Stance }[],
    // A picture with room to spare (`slack`): how much each way (device px), the scale and offset
    // it was drawn at, and the part of the page it holds, measured from where the glass was.
    ex: 0,
    ey: 0,
    a: 1,
    d: 1,
    e: 0,
    f: 0,
    box: { left: 0, top: 0, right: 0, bottom: 0 },
    /** The size of the glass's canvas and the place the picture was read from, the last time it was. */
    read: '',
    /** A scroll asked for the frame being drawn: the page went by as one piece, nothing behind the glass changed. */
    scrolled: false,
    timer: 0,
    /** The glass this one melted into when the picture was taken (COHESION): left out of it. */
    near: undefined as Element[] | undefined,
  }
  const press: Spring = { x: 0, v: 0 }
  const growX: Spring = { x: 0, v: 0 }
  const growY: Spring = { x: 0, v: 0 }
  const scale: Spring = { x: 1, v: 0 }
  const drop: Spring = { x: 0, v: 0 }
  // A row of droplets (more than one `data-vds-glass-drop`): where each one rests, from the host's
  // centre, and its radius; how far the body pulls back for them; one spring each, and the
  // seconds since they were let out (BUD).
  let buds: { x: number; y: number; r: number; el: HTMLElement }[] = []
  /** What each droplet's element was last told (see `ride`). */
  const rode: string[] = []
  // A droplet's own element rides with it: where it is from its place, its size, how far out it is.
  const ride = (i: number, dx: number, size: number, out: number) => {
    const key = `${dx.toFixed(1)}|${size.toFixed(3)}|${out.toFixed(3)}`
    if (rode[i] === key) return
    rode[i] = key
    const style = buds[i].el.style
    style.setProperty('--vds-glass-drop-x', `${dx.toFixed(1)}px`)
    style.setProperty('--vds-glass-drop-size', size.toFixed(3))
    style.setProperty('--vds-glass-drop-out', out.toFixed(3))
  }
  let budPull = 0
  /** A droplet above the host (`data-vds-glass-drop="above"`): how far over the host's top the body reaches while they are one. */
  let budRise = 0
  /** A droplet beside the host (`data-vds-glass-drop="beside"`): how far past the host's side the body reaches while they are one, under zero to the left. */
  let budSide = 0
  let budClock = 0
  const budSprings: Spring[] = []
  /** How much the droplet is on its way in (0–1), eased: the bridge is held flat then (see the lens). */
  let closing = 0
  // A pulse: seconds of its swell left, and how much the content bends with it (0–1).
  let settle = 0
  /** A nod: seconds left of a hover's swell alone (the droplet splitting off or melting in). */
  let nod = 0
  /** A nod asked for while the droplet is still on its way in: it plays once the two are one body. */
  let nodDue = false
  const playNod = () => {
    nodDue = false
    // Hovered, the hover swell is at rest already: its springs are pushed instead (a pulse's push).
    if (hovered) {
      growX.v += PULSE_KICK.x
      growY.v += PULSE_KICK.y
    } else nod = PULSE
  }
  let bend = 0
  /** The swell the glass is settling at (0–1, eased): the content bends by what is beyond it, so it is even once the glass holds still. */
  let bendFrom = 0
  let bent = ''
  /** What this canvas carries to undo a pull's stretch of the host: its `scale`, and the point it is taken about. */
  let unstretched = ''
  let unstretchedAt = ''
  /** Room kept for a stretch the host's owner makes (see `stretchGlass`), as a share of the glass's size. */
  let stretchRoom = 0
  const setBend = (next: string) => {
    if (bent === next) return
    bent = next
    if (next) host.style.setProperty('--vds-glass-bend', next)
    else host.style.removeProperty('--vds-glass-bend')
  }
  const maxScale = () => 1 + (2 * MAX_GROW_PX) / Math.max(w, 1)
  /** How far the glass has taken its cover over text (0–1), and where that is going (null = no picture of the page yet). */
  let cover = 0
  let covering: 0 | 1 | null = null
  let letGo = 0
  const overText = (text: boolean) => {
    if (text || covering === null) {
      clearTimeout(letGo)
      letGo = 0
      // (The first picture of the page: the glass appears as it should be.)
      if (covering === null) cover = text ? 1 : 0
      if (covering !== (text ? 1 : 0) && (text || covering !== null)) view.dirty = true
      covering = text ? 1 : 0
      if (text) engine.wake()
    } else if (covering && !letGo) {
      letGo = window.setTimeout(() => {
        letGo = 0
        // (What is past the edge of the screen is not pictured: glass on its way out has lost sight
        // of the text, not left it, and would thin out over ten frames as it goes.)
        const at = host.getBoundingClientRect()
        if (!view.visible || at.top < 0 || at.bottom > innerHeight || at.left < 0 || at.right > innerWidth) return
        covering = 0
        engine.wake()
      }, OVER_TEXT.after)
    }
  }
  // Glass that answers what lies behind it (GlassLook.adaptive): it reads its own picture of the
  // page when it has taken one, a few times a second at most, and settles into what it read.
  let adapting: ReturnType<typeof createAdapting> | null = null
  let adaptingAs = ''
  let readAt = 0
  let readLater = 0
  /** Looks at the page again after a change of theme. */
  const again: number[] = []
  /** It moved on the last frame, or has just read something: the next one shows it. */
  let answered = false
  const readPage = (at: { x: number; y: number; a: number; d: number }) => {
    clearTimeout(readLater)
    again.forEach(clearTimeout)
    const now = performance.now()
    const wait = readAt + READ_EVERY - now
    if (wait > 0) {
      readLater = window.setTimeout(() => readPage(at), wait)
      return
    }
    readAt = now
    const levels = readLevels(page.canvas, { x: at.x, y: at.y, w: w * at.a, h: h * at.d }, at.a, page.fill)
    if (!levels) return
    // (Glass that has turned goes back to the theme's own tone sooner than it left it.)
    const back = darkGlass !== darkTheme
    // (Glass the CSS dyes keeps the tone of its dye, and covers more of a page of the other tone.)
    const turn = tinted ? null : darkGlass ? (levels.luma > (back ? FLIP.back : FLIP.light) ? 'light' : null) : levels.luma < (back ? FLIP.back : FLIP.dark) ? 'dark' : null
    if (turn) {
      // (Read again as the other glass: its colours, its face and its labels.)
      flipped = turn
      seen = null
      view.dirty = true
      engine.wake()
      return
    }
    // Its darkest and brightest parts decide how far the glass must tone the page for its text (LEGIBLE).
    if (!seen || (['lowR', 'lowG', 'lowB', 'highR', 'highG', 'highB'] as const).some((key) => Math.abs(seen![key] - levels[key]) > 0.03)) {
      seen = levels
      view.dirty = true
      engine.wake()
    }
    if (!adapting?.read(levels)) return
    answered = true
    view.dirty = true
    engine.wake()
  }
  /** The tone its labels go by: what it reads (clear glass), or what a strong colour calls for. */
  const setTone = () => {
    const called = dyed && labelsOn(dyed.color, dyed.alpha)
    const tone = called ? (called === 'light' ? 'dark' : 'light') : (adapting?.tone() ?? (darkGlass ? 'dark' : 'light'))
    if (host.dataset.vdsGlassTone !== tone) host.dataset.vdsGlassTone = tone
    // The glass is not the tone of the theme around it: what is on it takes the other theme, so every
    // role of Virtari's is resolved again for it (text, icons, the controls inside). A theme the
    // host was given by its owner is left alone; the CSS then swaps the text roles (index.css).
    const flip = (tone === 'dark') !== darkTheme
    if (flip ? themed !== tone && (themed !== null || !host.hasAttribute('data-theme')) : themed !== null) {
      themed = flip ? tone : null
      if (themed) host.setAttribute('data-theme', themed)
      else host.removeAttribute('data-theme')
    }
    host.toggleAttribute('data-vds-glass-flip', flip)
  }
  const view: GlassView = {
    canvas,
    ctx,
    dirty: true,
    visible: false,
    rest: !!options.ahead,
    // What this glass is, for the light of a press (see GLOW in engine.ts): one that swells is a
    // button and takes the flash of a press; one that holds still (a card) is a surface.
    button: swell,
    flash,
    // A button is pulled after the pointer that holds it (PULL); glass that holds still (a card) is not.
    pull: pull && swell,
    grow: 1,
    step: (dt, still) => {
      const to = covering ?? 0
      const veiling = cover !== to
      if (veiling) {
        cover += (to - cover) * Math.min(1, dt * (to ? OVER_TEXT.in : OVER_TEXT.out))
        if (still || Math.abs(to - cover) < 0.004) {
          cover = to
          view.dirty = true
        }
      }
      const answering = !!adapting?.step(dt, still)
      if (adapting && (answering || answered)) {
        setTone()
        view.dirty = true
      }
      answered = answering
      if (still) {
        press.x = growX.x = growY.x = press.v = growX.v = growY.v = 0
        drop.x = hasDroplet && state.droplet === 'apart' ? 1 : 0
        drop.v = 0
        for (const b of budSprings) {
          b.x = drop.x
          b.v = 0
        }
        closing = drop.x ? 0 : 1
        bendFrom = hovered ? 1 : 0
        settle = nod = bend = 0
        nodDue = false
        setBend('')
        scale.x = 1
        view.grow = 1
        if (colorT !== 1) view.dirty = true
        colorT = 1
        return false
      }
      const greeting = settle > 0
      settle = Math.max(0, settle - dt)
      const nodding = nod > 0
      nod = Math.max(0, nod - dt)
      const hov = hovered || greeting || nodding ? 1 : 0
      // A pulse swells the glass as a press does, on top of the hover.
      // (A pointer that holds the glass to pull it keeps it pressed outside it too.)
      const down = pressed || (swell && view.held === true) || greeting
      const target = down ? Math.min(PRESS_SCALE, maxScale()) : hov ? Math.min(HOVER_SCALE, maxScale()) : 1
      const a = stepSpring(press, down ? 1 : 0, SPRINGS.press, dt)
      const b = stepSpring(growX, hov, SPRINGS.hoverX, dt)
      const c = stepSpring(growY, hov, SPRINGS.hoverY, dt)
      const d = stepSpring(scale, target, SPRINGS.press, dt)
      const apart = state.droplet === 'apart' && view.visible && !pressed
      const row = buds.length > 0
      let e = hasDroplet ? stepSpring(drop, apart ? 1 : 0, row ? (apart ? SPRINGS.budBody : SPRINGS.budIn) : apart ? SPRINGS.dropletOut : SPRINGS.dropletIn, dt) : false
      // The row: the body pulls back first, then the droplets come out, one a moment after the other.
      budClock = row && apart ? budClock + dt : 0
      for (let i = 0; i < buds.length; i++) {
        const out = apart && budClock >= BUD.wait + (i ? BUD.lead + (i - 1) * BUD.stagger : 0)
        if (stepSpring((budSprings[i] ??= { x: 0, v: 0 }), out ? 1 : 0, out ? SPRINGS.budOut : SPRINGS.budIn, dt) || (apart && !out)) e = true
      }
      closing = clamp(closing + (apart ? -1 : 1) * dt * 12)
      if (nodDue && (apart || drop.x < NOD_AT)) playNod()
      // The content follows the glass while the pulse lasts, and lets go as it settles.
      bend = clamp(bend + ((greeting ? 1 : 0) - bend) * Math.min(1, dt * (greeting ? PULSE_BEND.in : PULSE_BEND.out)))
      if (!greeting && bend < 0.004) bend = 0
      bendFrom = clamp(bendFrom + (hov - bendFrom) * Math.min(1, dt * (hov > bendFrom ? PULSE_BEND.even : PULSE_BEND.back)))
      const by = bend * PULSE_BEND.amount * 2 * HOVER_GROW
      setBend(bend ? `${(1 + (by * (growX.x - bendFrom) * h) / Math.max(w, 1)).toFixed(4)} ${(1 + by * (growY.x - bendFrom)).toFixed(4)}` : '')
      // The engine writes the host's scale: this, times the stretch of a pull.
      view.grow = scale.x
      const fading = 1 - colorT > 0.004
      colorT = fading ? colorT + (1 - colorT) * Math.min(1, dt * 14) : 1
      return a || b || c || d || e || greeting || nodding || nodDue || bend > 0 || fading || veiling || answering || (clear && live && view.visible)
    },
    lens: (refresh) => {
      if (refresh) {
        const style = getComputedStyle(host)
        ow = host.offsetWidth
        const oh = host.offsetHeight
        const scrolls = /auto|scroll/.test(style.overflowX + style.overflowY)
        inside = !alongside && (style.overflowX !== 'visible' || style.overflowY !== 'visible' || /paint|strict|content/.test(style.contain))
        w = inside ? host.clientWidth : ow
        h = inside ? host.clientHeight : oh
        skewX = inside ? host.clientLeft + w / 2 - ow / 2 : 0
        skewY = inside ? host.clientTop + h / 2 - oh / 2 : 0
        // (The CSS draws the line round glass that lies inside its host's border.)
        if (inside !== host.dataset.vdsGlass?.includes('inside')) host.dataset.vdsGlass = `${(host.dataset.vdsGlass ?? '').replace(/\s*inside/, '')}${inside ? ' inside' : ''}`.trim()
        // In a block that scrolls, the canvas is the first thing in it and sticks to its top: it takes no room (its margins take back its height).
        const pin = inside && scrolls && (style.display === 'block' || style.display === 'flow-root')
        if (pin !== pinned) {
          pinned = pin
          canvas.style.position = pin ? 'sticky' : 'absolute'
          canvas.style.display = pin ? 'block' : ''
          if (!pin) canvas.style.margin = ''
        }
        if (pinned) {
          if (host.firstChild !== canvas) host.prepend(canvas)
          pinY = -(parseFloat(style.paddingTop) || 0)
          pinX = -(parseFloat(style.paddingInlineStart) || 0)
          canvas.style.marginBlock = `${pinY}px ${-pinY - h}px`
          // (Its margin box is empty both ways, so it adds nothing to the size of the host or to what scrolls in it.)
          canvas.style.marginInline = `${pinX}px ${-pinX - w}px`
        }
        const text = getComputedStyle((themed ? host.parentElement : null) ?? host).getPropertyValue('--vds-color-neutral-12').trim()
        const ink = text ? engine.resolveColor(text) : null
        const wasDark = darkTheme
        darkTheme = ink ? 0.2126 * ink[0] + 0.7152 * ink[1] + 0.0722 * ink[2] > 0.5 : getComputedStyle(document.documentElement).colorScheme.includes('dark')
        if (darkTheme !== wasDark) {
          // Another theme: what it read of the page is out of date. What draws itself (a shader, a
          // canvas, a colour that fades) follows a moment later, so it looks again then.
          flipped = null
          seen = null
          page.stale = true
          for (const [i, wait] of [250, 900].entries()) {
            clearTimeout(again[i])
            again[i] = window.setTimeout(() => {
              page.stale = true
              view.dirty = true
              engine.wake()
            }, wait)
          }
        }
        // The glass takes the host's corners (`rounded-lg`); round enough is a pill. (Inside the border, they are that much tighter.)
        const pxOf = (rounding: string) => Math.max(0, (rounding.endsWith('%') ? (Math.min(ow, oh) * parseFloat(rounding)) / 100 : parseFloat(rounding) || 0) - (inside ? host.clientLeft : 0))
        const px = pxOf(style.borderTopLeftRadius)
        corner = px >= Math.min(w, h) / 2 - 0.5 ? null : px
        // A host whose corners differ (`rounded-t-2xl`) keeps each its own.
        const four: [number, number, number, number] = [px, pxOf(style.borderTopRightRadius), pxOf(style.borderBottomRightRadius), pxOf(style.borderBottomLeftRadius)]
        corners = corner !== null && four.some((r) => Math.abs(r - px) > 0.01) ? four : null
        // The droplet: a direct child marked `data-vds-glass-drop`, laid out by its owner at the end.
        const had = hasDroplet
        const marked = state.droplet === 'none' ? [] : ([...host.children].filter((c) => c.hasAttribute('data-vds-glass-drop')) as HTMLElement[])
        hasDroplet = marked.length > 0
        // More than one is a row (BUD): each rests where its own element is laid out, the nearest first.
        // (Or the one that stands outside the host, over it or beside it: a row of one, let out of that end of the body.)
        const lone = marked.length === 1 ? marked[0].dataset.vdsGlassDrop : ''
        const over = lone === 'above' || lone === 'beside'
        buds =
          marked.length > 1 || over
            ? marked
                .map((el) => ({ x: el.offsetLeft + host.clientLeft + el.offsetWidth / 2 - w / 2, y: el.offsetTop + host.clientTop + el.offsetHeight / 2 - h / 2, r: el.offsetWidth / 2, el }))
                .sort((a, b) => a.x - b.x)
                .slice(0, 4)
            : []
        // The body ends as far before the first droplet as the droplets are from each other.
        rode.length = 0
        budPull = buds.length > 1 ? Math.max(0, w / 2 - (buds[0].x - buds[0].r - Math.max(0, buds[1].x - buds[1].r - buds[0].x - buds[0].r))) : 0
        budRise = lone === 'above' ? Math.max(0, -h / 2 - (buds[0].y - buds[0].r)) : 0
        budSide = lone !== 'beside' ? 0 : buds[0].x < 0 ? -Math.max(0, -w / 2 - (buds[0].x - buds[0].r)) : Math.max(0, buds[0].x + buds[0].r - w / 2)
        // Springs step before shapes are read: one more frame lets the droplet start moving.
        if (hasDroplet !== had) engine.wake()
        const s = engine.resolveColor(surfaceColorOf(host.parentElement))
        surface = [s[0], s[1], s[2]]
        if (clear) {
          const o = state.optics
          const luminance = flipped ? (flipped === 'light' ? 1 : 0) : 0.2126 * surface[0] + 0.7152 * surface[1] + 0.0722 * surface[2]
          // Yours first; on a dark page, the dark glass's own colour before plain black.
          const own = style.getPropertyValue('--vds-glass-tint').trim()
          const custom = o?.tintColor || own || (luminance > 0.5 ? '' : (o?.dark?.tintColor ?? ''))
          const t = custom ? engine.resolveColor(custom) : null
          const tc: Rgb = t ? [t[0], t[1], t[2]] : luminance > 0.5 ? [1, 1, 1] : [0, 0, 0]
          // Light or dark glass: lets the host pick a readable text colour (data-[glass-tone=…]:).
          const tone = 0.2126 * tc[0] + 0.7152 * tc[1] + 0.0722 * tc[2] > 0.5 ? 'light' : 'dark'
          darkGlass = tone === 'dark'
          const { adaptive, surfaced: kind } = state
          // The host's CSS may colour its glass for a state it is in (selected, invalid): `--vds-glass-dye`.
          const dye = style.getPropertyValue('--vds-glass-dye').trim() || state.dye
          const c = dye ? engine.resolveColor(dye) : null
          dyed = c ? { color: [c[0], c[1], c[2]], alpha: c[3] } : undefined
          const as = adaptive ? `${kind}:${darkGlass}` : ''
          if (as !== adaptingAs) {
            adaptingAs = as
            adapting = as ? createAdapting(kind === 'clear', darkGlass) : null
            // (It reads the page anew, from a new picture of it.)
            if (as) page.stale = true
            readAt = 0
          }
          setTone()
          color = [tc, tc]
          tinted = own && t ? tc : undefined
          // An optional line just inside the rim.
          const line = darkGlass ? { ...o, ...o?.dark } : o
          const bc = line?.borderColor && (line.borderAlpha ?? 0) > 0 ? engine.resolveColor(line.borderColor) : null
          border = bc ? [[bc[0], bc[1], bc[2]], [bc[0], bc[1], bc[2]]] : null
          borderAlpha = bc ? clamp((line?.borderAlpha ?? 0) * bc[3]) : 1
          const oc = (line?.outlineAlpha ?? 0) > 0 ? engine.resolveColor(line?.outlineColor || '#000000') : null
          outline = oc ? { color: [oc[0], oc[1], oc[2]], alpha: clamp((line?.outlineAlpha ?? 0) * oc[3]) } : null
          colorT = 1
          sampled = true
        } else {
          // Read the host's own fill and border with the glass briefly lifted.
          const had = 'vdsGlassReady' in host.dataset
          const transition = host.style.transition
          host.style.transition = 'none'
          if (had) delete host.dataset.vdsGlassReady
          const st = getComputedStyle(host)
          const fill = engine.resolveColor(st.backgroundColor)
          const bw = st.borderTopStyle === 'solid' ? parseFloat(st.borderTopWidth) || 0 : 0
          const bc = engine.resolveColor(st.borderTopColor)
          const cannot = !paintsNothing(st.backgroundImage) || (st.borderTopStyle !== 'solid' && st.borderTopStyle !== 'none')
          if (had) {
            host.dataset.vdsGlassReady = ''
            void getComputedStyle(host).backgroundColor
          }
          host.style.transition = transition
          const next = mixRgb(surface, [fill[0], fill[1], fill[2]], fill[3])
          const nextBorder: Rgb | null = bw > 0 && bc[3] > 0.02 ? mixRgb(next, [bc[0], bc[1], bc[2]], bc[3]) : null
          unpaintable = cannot || (fill[3] < 0.02 && !nextBorder)
          const now = sampled ? mixRgb(color[0], color[1], colorT) : next
          const nowBorder = sampled && border ? mixRgb(border[0], border[1], colorT) : (nextBorder ?? next)
          const changed = sampled && (now.some((v, i) => Math.abs(v - next[i]) > 0.004) || !!border !== !!nextBorder)
          color = [now, next]
          border = nextBorder ? [nowBorder, nextBorder] : null
          colorT = changed ? 0 : 1
          sampled = true
          if (changed) engine.wake()
        }
      }
      if (w < 2 || h < 2) return null
      if (unpaintable) {
        if (ready) {
          ready = false
          delete host.dataset.vdsGlassReady
        }
        return null
      }
      // The host itself is scaled; the glass inside the canvas is divided by that scale.
      const p = clamp(press.x, -0.12, 1.15)
      const s = Math.max(0.5, scale.x)
      const k = lerp(1, Math.min(PRESS_SCALE, maxScale()), p) / s
      const grow = (h * HOVER_GROW) / s
      const row = buds.length > 0
      const t = hasDroplet ? clamp(drop.x, 0, row ? 1.2 : 1.06) : 0
      const pull = row ? budPull * t : h * (1 + DROPLET_GAP) * t
      // A droplet above: the body's top is this far over the host's (under it, as the spring swings past).
      const rise = budRise * (1 - t)
      // A droplet beside: the same of the body's side, and which side it is.
      const aside = Math.abs(budSide) * (1 - t)
      const sideways = Math.sign(budSide)
      // The glass is shaded for this height: its own, or the one it has at rest (`restHeight`).
      const sh = Math.max(1, state.restHeight ?? h)
      const hy = (h / 2) * k + grow * growY.x
      // Swollen, the droplet's end sits a little off the body's. It joins it as the two
      // become one, or the end would jump when the droplet goes (the spring's last
      // ripple brings it back for a moment).
      const dropX = (w / 2 - h / 2) * k + grow * lerp(growX.x - growY.x, growX.x * 0.5, smooth(0, 0.15, t))
      // The canvas keeps 8px beside the glass and 10px above it, and more whenever the glass
      // swells past that (a push while it is already swollen): its end is never cut off.
      // A row's droplets rest inside the host; the canvas keeps room for the furthest one's swing past its place.
      const swing = row ? Math.ceil((buds[buds.length - 1].x - (w / 2 - budPull)) * BUD.overshoot) + 2 : 0
      const reach = Math.max((w / 2) * k + grow * growX.x, !row && t > 0.001 ? dropX + hy : 0)
      // A pull stretches the host. That stretch is undone on this canvas and drawn by the glass
      // itself: it stays a pill with round ends, as long and as thin as the pull makes it, and
      // bends what really lies behind it (not a picture of it, pulled out of shape with the host).
      const px = view.pulled?.sx ?? 1
      const py = view.pulled?.sy ?? 1
      // Room for the longest a pull can make it, taken once: a canvas that changed size on
      // every frame of a pull would be painted from scratch each time.
      const most = stretchRoom > 0 ? stretchRoom : px === 1 && py === 1 ? 0 : Math.max(w, h) <= PULL.smallUntil ? PULL.smallStretchMax : PULL.stretchMax
      // A button also keeps room for its side of a bridge to glass it melts into (COHESION).
      const melt = swell ? Math.ceil(cohesionSoftness(h) / 4) + 3 : 0
      // A drop shadow tuned softer or further than the kit's own (GlassOptics) needs more room
      // below and beside the glass; the kit's own keeps the room it always had.
      const tuned = state.optics
      const cast = (tuned?.shadow ?? 1) > 0
      const softly = (swell ? 34 : 34 * 0.6) * Math.max(0.05, tuned?.shadowSoftness ?? 1) * 1.5
      const below = ((swell ? 22 : 22 * 0.5) * Math.max(0, tuned?.shadowOffset ?? 1) * 1.6 + softly) / DESIGN_HEIGHT
      const beside = cast && (tuned?.shadowSoftness ?? 1) > 1 ? Math.ceil((sh * softly) / DESIGN_HEIGHT) + 8 : 0
      // A bezel (see GlassOptics.bendMode): its bevel's width and the pull at the very edge, in px.
      const bevelWidth = tuned?.bendMode !== 'bezel' ? 0 : tuned.bendDepth === undefined ? Math.min(0.3 * Math.min(w, h), 36) : (clamp(tuned.bendDepth) * Math.min(w, h)) / 2
      const bezel = bevelWidth > 0 ? { depth: bevelWidth, bend: (tuned?.refraction ?? 2) * 0.5 * bevelWidth, zoom: tuned?.zoom, split: 0.2 * Math.max(0, tuned?.dispersion ?? 0.6), shine: tuned?.rimShine } : undefined
      // (One that bends the other way reads the page past its own edge: room for that.)
      const outward = bezel && bezel.bend < 0 ? Math.ceil(-bezel.bend) + 2 : 0
      // A frosted face: its frost gathers, and its shadow reaches, this far past the glass.
      const kind = darkGlass ? state.surfacedDark : state.surfaced
      const face = kind && kind !== 'liquid' ? faceOf(kind, w, sh, darkGlass, state.floating, state.amount) : undefined
      if (face && dyed) face.tint = dyed
      if (face && seen) {
        const need = legible(face, seen)
        face.lift += need.lift
        if (need.dim) face.dim = Math.max(face.dim ?? 0, need.dim)
      }
      if (face && state.squircle) {
        face.squircle = true
        adapting?.apply(face, dyed && labelsOn(dyed.color, dyed.alpha))
      }
      const faceRoom = face ? Math.ceil(2.5 * Math.max(FROSTED.frost, face.frost ?? 0, face.shadow.sigma)) + 2 : 0
      const frame = !face && tuned?.frame ? frameOf(darkGlass) : undefined
      // (Its rim takes the colour of what lies this far off. A `fixedWidth` glass may stand 16 px from the edge of the screen, and nothing of it may reach past that.)
      const frameRoom = !frame ? 0 : fixedWidth ? 14 : 26
      const besideFor = (stretch: number) => Math.max(8, faceRoom, frameRoom, Math.ceil(reach * (1 + stretch) - w / 2 + 2), melt, swing, beside, outward, budSide ? Math.ceil(Math.abs(budSide)) + 10 : 0)
      const aboveFor = (stretch: number) => Math.max(10, faceRoom, frameRoom, Math.ceil(hy * (1 + stretch) - h / 2 + 2), melt, Math.ceil(beside / 3), outward, budRise ? Math.ceil(budRise) + 10 : 0)
      // (Inside its host the canvas is the glass and no more: what reached past it would be cut, or scrolled to.)
      const fullX = inside ? 0 : besideFor(most)
      const above = inside ? 0 : aboveFor(most)
      // Below the glass the canvas keeps room for its drop shadow. Glass that casts none (a card:
      // its shadow is CSS) needs no more there than above it, and a canvas that much smaller is
      // that much less to paint, upload, shade and copy on every frame.
      const fullBottom = inside ? 0 : Math.max(face ? faceRoom + face.shadow.y : !cast ? above : Math.round(sh * Math.max(0.8, below + 0.08) + 4) + (beside ? 8 : 0), outward)
      // In a box that scrolls, a canvas that reached past what is in the box would be scrolled to: a
      // popover with a field at its edge got a scrollbar. It ends where the box's own content ends,
      // which loses nothing: past that the box cuts it.
      let padX = fullX
      let padBottom = fullBottom
      if (!inside && roomX <= 0 && roomY <= 0) {
        if (!scroller || !scroller.contains(host)) scroller = scrollerOf(host) ?? host
        if (scroller !== host) {
          const box = scroller
          const root = box === document.documentElement
          const at = host.getBoundingClientRect()
          const around = root ? undefined : box.getBoundingClientRect()
          const bottom = at.bottom - (around ? around.top + box.clientTop - box.scrollTop : -scrollY)
          const left = at.left - (around ? around.left + box.clientLeft - box.scrollLeft : -scrollX)
          const rtl = getComputedStyle(box).direction === 'rtl'
          if (bottom + fullBottom > box.scrollHeight - 1 || (rtl ? left - fullX < box.clientWidth - box.scrollWidth + 1 : left + at.width + fullX > box.scrollWidth - 1)) {
            const own = ownSize(box)
            padBottom = Math.min(fullBottom, Math.max(0, Math.floor(own.height - bottom)))
            padX = Math.min(fullX, Math.max(0, Math.floor(rtl ? left - (box.clientWidth - own.width) : own.width - left - at.width)))
          }
        }
      }
      // Glass that grows keeps its canvas to steps of GROW: the rest of a step is spare room above it.
      const padTop = inside ? 0 : above + (roomX > 0 || roomY > 0 ? (GROW - ((Math.ceil(h) + above + padBottom) % GROW)) % GROW : 0)
      // The room a pull takes is for the glass alone: the shadow ends where it did before the
      // pull (it fades out before the canvas's edge, and would jump with that edge otherwise).
      const pullRoom = most ? { x: Math.max(0, padX - besideFor(0)), top: above - aboveFor(0) } : undefined
      // Glass that grows sideways keeps its canvas's width to steps of GROW_WIDE: the rest of a step is spare room past its right edge.
      const spare = roomX > 0 && !fixedWidth && !inside ? (GROW_WIDE - ((Math.ceil(w) + 2 * padX) % GROW_WIDE)) % GROW_WIDE : 0
      const origin = `${padX + w / 2}px ${padTop + h / 2}px`
      const undo = px === 1 && py === 1 ? '' : `${(1 / px).toFixed(6)} ${(1 / py).toFixed(6)}`
      if (undo !== unstretched || (undo && origin !== unstretchedAt)) {
        canvas.style.transformOrigin = unstretchedAt = origin
        canvas.style.scale = unstretched = undo
      }
      const rect = host.getBoundingClientRect()
      // An input's place in the box its canvas is placed in.
      let sideX = 0
      let sideY = 0
      if (alongside) {
        const box = canvas.offsetParent
        if (box === host.offsetParent) {
          sideX = host.offsetLeft
          sideY = host.offsetTop
        } else {
          const b = box?.getBoundingClientRect()
          sideX = rect.left - (b ? b.left + box!.clientLeft - box!.scrollLeft : -scrollX)
          sideY = rect.top - (b ? b.top + box!.clientTop - box!.scrollTop : -scrollY)
        }
      }
      const pc = clamp(press.x)
      const unit = sh / DESIGN_HEIGHT
      const bevel = lerp(DESIGN_HEIGHT * 0.42, 62, pc)
      // Square corners swell with the glass.
      const radius = corner === null ? 999 : corner * (hy / (h / 2))
      const each = corners ? (corners.map((r) => r * (hy / (h / 2))) as [number, number, number, number]) : undefined
      const { optics: o, covers } = state
      const over = covers || face?.kitLight !== undefined ? cover : 0
      const tint = over ? lerp(state.tint, Math.max(state.tint, state.overText.tint), over) : state.tint
      const blur = over ? lerp(state.blur, Math.max(state.blur, state.overText.blur), over) : state.blur
      // How much its own colour covers it. (A face has none; under the kit's light its rim mirrors as much as glass so covered would.)
      // (Clear glass has no face: its own colour covers as much as its text needs.)
      const covered = clamp(darkGlass ? Math.max(o?.dark?.tint ?? tint, over ? tint : 0) : tint)
      const own = !face && seen ? Math.max(covered, legibleCover(seen, darkGlass, tinted)) : covered
      if (face?.kitLight !== undefined) face.kitLight = own
      // The engine scales the shadow with the light too; divide it back out, so they tune apart.
      const strength = Math.max(clamp(o?.light ?? 1, 0, 3), 1e-4)
      // The gooey bridge opens as the droplet leaves and closes once it has snapped.
      const bridge = h * 0.34 * py * smooth(0, 0.15, t) * (1 - smooth(0.8, 1, t))
      // On its way in, the droplet ends up inside the body's end, and a bridge that soft would
      // swell that end past the body (it grew, then shrank as the droplet went). There the
      // bridge only fills the dip between the two: the end stays as tall as the rest.
      const dip = Math.hypot(hy * py, (pull * k * px) / 2) - hy * py
      // A row: the first droplet swells where it belongs, as the body's end passes it; the others
      // leave its far side, small, and grow on the way to their own places. Their elements ride along.
      const droplets = !row
        ? undefined
        : buds.flatMap((b, i) => {
            const d = Math.min(budSprings[i]?.x ?? 0, 1 + BUD.overshoot)
            const size = lerp(BUD.seed, 1, smooth(0, Math.min(1, BUD.grown + i * BUD.grownStep), d))
            const x = lerp(lerp(buds[0].x, b.x, clamp(BUD.from)), b.x, d)
            ride(i, x - b.x, size, clamp(d))
            if (d <= 0.001) return []
            const soft = sh * BUD.softness * smooth(0, 0.15, d) * (1 - smooth(0.8, 1, d))
            // On its way in a droplet is let go of sooner: its bridge would swell the body's end.
            return [{ x, y: b.y + rise / 2, r: b.r * size, k: soft * (1 - 0.6 * closing) }]
          })
      return {
        // The canvas is placed against the padding box; the glass is measured on the border box.
        // (Inside a host that scrolls it is moved back by the scroll, unless the browser holds it. Beside an input it is placed where the input is.)
        left: inside ? (pinned ? pinX : host.scrollLeft) : alongside ? sideX - padX : -padX - host.clientLeft,
        top: inside ? (pinned ? pinY : host.scrollTop) : alongside ? sideY - padTop : -padTop - host.clientTop,
        width: w + 2 * padX + spare,
        height: h + padTop + padBottom,
        room: pullRoom,
        unit,
        cx: padX + w / 2,
        cy: padTop + h / 2 - rise / 2,
        hx: ((w / 2 - pull / 2) * k + grow * growX.x) * px + aside / 2,
        hy: hy * py + rise / 2,
        radius,
        corners: each,
        bodyX: (-pull / 2) * k * px + (sideways * aside) / 2,
        droplets,
        droplet:
          !row && t > 0.001
            ? {
                x: dropX * px,
                r: hy * py,
                k: lerp(bridge, Math.min(bridge, 4 * dip), closing),
              }
            : undefined,
        // Shading bands deeper than a square corner would meet in diagonal seams: the bevel
        // stays within the corner, and the bend keeps the depth it has on a pill.
        bevel: (corner === null ? bevel : Math.min(bevel, (radius / unit) * 1.2)) * Math.max(0.05, o?.bevel ?? 1),
        band: corner === null || hasDroplet ? undefined : bevel * 0.35 * Math.max(0.05, o?.bendDepth ?? 1),
        face,
        frame,
        shadow: (0.12 * lerp(0.55, 1, pc) * Math.max(0, o?.shadow ?? 1)) / strength,
        shadowSoftness: 34 * lerp(0.6, 1, pc) * Math.max(0.05, o?.shadowSoftness ?? 1),
        shadowOffset: 22 * lerp(0.5, 1, pc) * Math.max(0, o?.shadowOffset ?? 1),
        shadowFlush: o?.shadowFlush,
        strength,
        tune: o && {
          rim: o.rim,
          rimWidth: o.rimWidth,
          fresnel: o.fresnel,
          inner: o.inner,
          reflection: o.reflection,
          caustic: o.caustic,
          mirror: o.mirror,
          bendCurve: o.bendCurve,
          bendDepth: o.bendDepth,
          saturation: o.saturation,
          frostEdge: o.frostEdge,
        },
        color: mixRgb(color[0], color[1], colorT),
        border: border ? mixRgb(border[0], border[1], colorT) : undefined,
        borderAlpha: clear ? borderAlpha : undefined,
        borderWidth: clear ? o?.borderWidth : undefined,
        outline: clear && outline ? { ...outline, width: Math.max(0, o?.outlineWidth ?? 1) } : undefined,
        surface,
        edgeClear: 0.2,
        cursorLight: o?.cursorLight ?? true,
        pointerLight: o?.pointerLight ?? true,
        // What the rim of clear glass mirrors: the page around it. Tinted glass mirrors nothing.
        reflection: !clear ? undefined : {
          height: sh,
          live,
          paint: (around, reach) => {
            const at = placeOf(host.getBoundingClientRect())
            const box = { left: at.x - padX, top: at.y - padTop, width: w + 2 * padX + spare, height: h + padTop + padBottom }
            drawAround(around, (backdrop ? host.closest(backdrop) : null) ?? document.body, box, reach, {
              skip: (el) => el === host || el === canvas || el.hasAttribute('data-vds-glass-skip') || (!!except && el.matches(except)),
              onStale: dirty,
            })
          },
        },
        refraction: clear
          ? {
              paint: (back) => {
                back.translate(padX, padTop)
                const fill = rgbCss(surface)
                const recoloured = fill !== page.fill
                page.fill = fill
                const root = (backdrop ? host.closest(backdrop) : null) ?? document.body
                const from = placeOf(host.getBoundingClientRect())
                const lx = from.x
                const ly = from.y
                const target = back.canvas
                const key = `${target.width}:${target.height}:${Math.round(lx * 2)}:${Math.round(ly * 2)}:${Math.round(scrollX)}:${Math.round(scrollY)}`
                const now = performance.now()
                if (!page.ctx) page.ctx = page.canvas.getContext('2d')
                const region = { left: lx - padX, top: ly - padTop, right: lx + w + padX, bottom: ly + h + padBottom }
                // How far the glass has gone over the page since the picture was taken.
                const dx = lx - page.lx + scrollX - page.sx
                const dy = ly - page.ly + scrollY - page.sy
                // Scrolling with the page, the glass keeps the same page behind it: the picture it
                // has is still right, unless something in it moves by itself or is pinned to the
                // viewport (a sticky header), now or when it was taken. Without a scroll since, the
                // picture is only short of a pinned element the glass has come to since.
                const touching = page.pinned.filter((el) => {
                  const b = el.getBoundingClientRect()
                  return b.width > 0 && b.height > 0 && b.right > region.left && b.left < region.right && b.bottom > region.top && b.top < region.bottom
                })
                const still =
                  scrollX === page.sx && scrollY === page.sy
                    ? touching.every((el) => page.painted.includes(el))
                    : page.rigid && !touching.length && page.loose.every(({ el, stood }) => standsAs(stood, stanceOf(el, lx, ly))) && !page.pins.some((b) => b.right > dx - padX && b.left < dx + w + padX && b.bottom > dy - padTop && b.top < dy + h + padBottom)
                const rides = !live && still && page.size === `${target.width}:${target.height}` && Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05
                // A picture taken with room to spare (`slack`) still holds the page behind glass that
                // has moved or grown since, as long as all the glass reads lies inside it: it is read
                // from where the glass now is, under the same terms as a scroll, whatever its age.
                const at = back.getTransform()
                const moved = key !== page.key
                // (A twentieth of a px either way, as a scroll is given: glass with no room one way has not moved that way.)
                const holds =
                  !live &&
                  page.ex + page.ey > 0 &&
                  still &&
                  at.a === page.a &&
                  at.d === page.d &&
                  dx - padX > page.box.left - 0.05 &&
                  dy - padTop > page.box.top - 0.05 &&
                  dx + w + padX < page.box.right + 0.05 &&
                  dy + h + padBottom < page.box.bottom + 0.05
                const byScroll = page.scrolled
                page.scrolled = false
                // Glass this one melts into (COHESION) is the same body now: the picture leaves it out.
                if (page.near !== view.near) {
                  page.near = view.near
                  page.stale = true
                }
                // The page is re-painted when the glass moves over it, and at most every 120 ms
                // otherwise. `live` reads it every frame at 60 Hz, and every second or third on a
                // faster display. Not while the page scrolls and the glass rides along (`carried`):
                // it takes one once the scroll has ended. (Glass inside its picture takes the next
                // where it comes to rest, or at once when the page's colour has changed: a theme.)
                const aged = now - page.at > (live ? 12 : 120)
                const carried = rides && byScroll
                const again = !!page.ctx && (page.stale || (holds ? recoloured : (moved && !rides) || (aged && !carried)))
                clearTimeout(page.timer)
                page.timer = 0
                let same = false
                if (page.ctx && again) {
                  page.stale = false
                  page.key = key
                  page.at = now
                  page.size = `${target.width}:${target.height}`
                  page.lx = lx
                  page.ly = ly
                  page.sx = scrollX
                  page.sy = scrollY
                  const rx = live ? 0 : roomX
                  const ry = live ? 0 : roomY
                  const ex = Math.round(rx * at.a)
                  const ey = Math.round(ry * at.d)
                  page.ex = ex
                  page.ey = ey
                  page.a = at.a
                  page.d = at.d
                  page.e = at.e
                  page.f = at.f
                  page.box = { left: -padX - rx, top: -padTop - ry, right: w + padX + rx, bottom: h + padBottom + ry }
                  const reach = { left: region.left - rx, top: region.top - ry, right: region.right + rx, bottom: region.bottom + ry }
                  if (page.canvas.width !== target.width + 2 * ex || page.canvas.height !== target.height + 2 * ey) {
                    page.canvas.width = target.width + 2 * ex
                    page.canvas.height = target.height + 2 * ey
                  }
                  const pc2 = page.ctx
                  pc2.setTransform(1, 0, 0, 1, 0, 0)
                  pc2.clearRect(0, 0, page.canvas.width, page.canvas.height)
                  pc2.setTransform(at.a, at.b, at.c, at.d, at.e + ex, at.f + ey)
                  const found = { pinned: [] as Element[], touched: false, loose: [] as Element[], fixed: false, text: false, within: { left: lx, top: ly, right: lx + w, bottom: ly + h } }
                  drawDom(pc2, root, {
                    origin: { left: lx, top: ly },
                    region: reach,
                    // (What is pinned to the viewport is pictured where the glass itself is, not in the room around it.)
                    pinnedIn: region,
                    behind: host,
                    skip: (el) => el === host || el === canvas || el.hasAttribute('data-vds-glass-skip') || !!view.near?.includes(el) || (!!except && el.matches(except)),
                    onStale: () => {
                      page.stale = true
                      view.dirty = true
                      engine.wake()
                    },
                    found,
                  })
                  if (state.covers || state.surfaced === 'hybrid') overText(found.text)
                  readPage({ x: at.e + ex, y: at.f + ey, a: at.a, d: at.d })
                  page.pinned = found.pinned
                  page.rigid = !found.fixed && found.loose.length <= LOOSE
                  page.loose = page.rigid ? found.loose.map((el) => ({ el, stood: stanceOf(el, lx, ly) })) : []
                  page.painted = []
                  page.pins = []
                  for (const el of found.touched ? found.pinned : []) {
                    const b = el.getBoundingClientRect()
                    if (!(b.width > 0 && b.height > 0 && b.right > region.left && b.left < region.right && b.bottom > region.top && b.top < region.bottom)) continue
                    page.painted.push(el)
                    page.pins.push({ left: b.left - lx, top: b.top - ly, right: b.right - lx, bottom: b.bottom - ly })
                  }
                  // A large glass whose new picture shows what the last one did is not drawn for it.
                  const print = target.width * target.height >= LARGE ? printOf(page.canvas) : null
                  same = print !== null && print === page.print
                  page.print = print
                }
                // Whole device pixels: the picture is not resampled on the way.
                const kept = holds && !again
                const ox = kept ? -Math.round(page.ex + page.a * dx + page.e - at.e) : -page.ex
                const oy = kept ? -Math.round(page.ey + page.d * dy + page.f - at.f) : -page.ey
                // Away from where the picture was taken, or asked to draw again with one that has
                // aged: once the glass has been still for a moment it takes a picture of its own,
                // where it rests. One glass at a time (SETTLE). A scroll is no reason for glass with
                // room in its picture (the page is still by its own word); other glass that a scroll
                // carried along takes one picture after it.
                if (kept ? !rides || (!byScroll && now - page.at > SETTLE.after) : carried && aged && !again) {
                  whenSettled(
                    (timer) => (page.timer = timer),
                    () => {
                      page.stale = true
                      view.repaint = true
                      engine.wake()
                    },
                  )
                }
                // The same picture of the page, read from the same place as last time: the engine keeps its texture.
                const read = `${target.width}:${target.height}:${ox}:${oy}`
                const shifted = read !== page.read
                page.read = read
                if (kept && shifted) movedAt = now
                const changed = (again && !same) || recoloured || shifted
                // Glass that scrolls with the page comes here on every frame with nothing new behind it:
                // its texture stays, so nothing is painted for it.
                if (changed || !view.textured) {
                  back.fillStyle = fill
                  back.fillRect(-padX, -padTop, w + 2 * padX + spare, h + padTop + padBottom)
                  back.save()
                  back.setTransform(1, 0, 0, 1, 0, 0)
                  back.drawImage(page.canvas, ox, oy)
                  back.restore()
                }
                return changed
              },
              refract: lerp(44, 37, pc) * Math.max(0, o?.refraction ?? 1),
              magnify: Math.max(0, o?.magnify ?? 0),
              dispersion: Math.max(0, o?.dispersion ?? 0.12),
              blurCenter: Math.max(0, o?.clearBlur ?? 0.35),
              blurEdge: Math.max(0, o?.clearBlurEdge ?? 2.2),
              frost: face ? 0 : own,
              blur: face ? (face.frost ?? FROSTED.frost) : blur,
              blurMix: o?.frostMix,
              radial: o?.bendMode === 'radial' ? 0.065 * Math.max(0, o?.refraction ?? 1) : undefined,
              bezel,
            }
          : undefined,
        screenX: placeOf(rect).x + w / 2,
        screenY: placeOf(rect).y + h / 2,
        // The host's scale on screen (its own and its ancestors'), without a pull's stretch, which the canvas undoes.
        scale: rect.width / Math.max(ow * px, 1e-3),
      }
    },
    drawn: () => {
      if (ready) return
      ready = true
      host.dataset.vdsGlassReady = ''
    },
    lost: () => {
      delete host.dataset.vdsGlassReady
      view.grow = 1
    },
  }

  const isDisabled = () => host.matches(":disabled, [aria-disabled='true']")
  const dirty = () => {
    view.dirty = true
    engine.wake()
  }
      // The nod: a hover's swell alone, for PULSE seconds. A droplet melting in swells once it is
  // in: pushed while it is still out, its end would stick out past the body's.
  const nodOnce = () => {
    if (!swell || host.matches(':disabled')) return
    if (hasDroplet && state.droplet === 'merged' && drop.x >= NOD_AT) nodDue = true
    else playNod()
    dirty()
  }
  // The pulse (see `pulse`): the glass swells as under a hover and a press at once, and lets
  // go. Hovered, its hover swell is at rest already: those springs are pushed, so it wobbles.
  const pulseOnce = () => {
    if (!swell || host.matches(':disabled')) return
    if (hovered) {
      growX.v += PULSE_KICK.x
      growY.v += PULSE_KICK.y
    }
    settle = Math.max(0, state.pulseHold ?? PULSE)
    // A button is lit as it swells, as by a press at its centre (the engine's rule, above GLOW).
    engine.light(view)
    dirty()
  }
  // (See `lightGlass`.)
  lightOf.set(host, () => {
    engine.light(view)
    dirty()
  })
  // (See `stretchGlass`.)
  stretchOf.set(host, (sx, sy, most) => {
    if (stretchRoom !== most) view.dirty = true
    stretchRoom = most
    view.pulled = { x: 0, y: 0, sx, sy }
    view.repaint = true
    engine.wake()
  })
  const unlit = () => {
    lightOf.delete(host)
    stretchOf.delete(host)
  }
  const onDown = () => {
    if (!swell || isDisabled()) return
    pressed = true
    engine.wake()
  }
  const onUp = () => {
    pressed = false
    engine.wake()
  }
  const onEnter = (e: PointerEvent) => {
    if (!swell || e.pointerType !== 'mouse' || isDisabled()) return
    hovered = true
    dirty()
  }
  const onLeave = () => {
    pressed = false
    hovered = false
    dirty()
  }
  const target: HTMLElement = (trigger ? host.closest<HTMLElement>(trigger) : null) ?? host
  if (target !== host) view.pressArea = target
  target.addEventListener('pointerdown', onDown)
  target.addEventListener('pointerup', onUp)
  target.addEventListener('pointercancel', onUp)
  target.addEventListener('pointerenter', onEnter)
  target.addEventListener('pointerleave', onLeave)
  let seenOnce = false
  const io = new IntersectionObserver(([entry]) => {
    const first = !view.visible && !seenOnce
    view.visible = entry.isIntersecting
    if (view.visible) seenOnce = true
    // Drawn ahead of the screen, it is as it was when it comes back.
    if (first || !options.ahead) dirty()
  }, { rootMargin: options.ahead ?? '0px' })
  io.observe(host)
  const ro = new ResizeObserver(dirty)
  ro.observe(host)
  // The host's owner resized it by hand and says so (see the top of this file).
  host.addEventListener('vds-glass-measure', dirty)
  // Content changes (label, selected state) re-check the droplet and colours.
  const mo = new MutationObserver(dirty)
  mo.observe(host, {
    childList: true,
    attributes: true,
    attributeFilter: ['class', 'disabled', 'aria-pressed', 'aria-checked', 'aria-selected', 'aria-expanded', 'data-state'],
  })
  // A scroll never changes the glass: sizes and colours are not read again. When the page scrolls,
  // the glass and what lies behind it go by together (`scrolled`). When a box scrolls with the glass
  // inside it, the picture is taken again: the glass has moved and the page around the box has not. A
  // box that scrolls under the glass is read as the page behind still glass is; one elsewhere draws
  // nothing. (What the rim mirrors is the engine's to take: see `around` on GlassView.)
  const onScroll = (e: Event) => {
    const box = e.target instanceof Element ? e.target : null
    // The host scrolls its own content: the glass stays, and only its canvas is put back (unless the browser holds it).
    if (box === host) return pinned ? undefined : dirty()
    if (!clear) return
    // Glass that goes by with the page has the same page behind it.
    if (options.ahead && (!box || box.contains(host))) return
    if (!box) page.scrolled = true
    else if (box.contains(host)) page.stale = true
    else {
      const a = box.getBoundingClientRect()
      const b = canvas.getBoundingClientRect()
      if (!(a.right > b.left && a.left < b.right && a.bottom > b.top && a.top < b.bottom)) return
    }
    view.repaint = true
    engine.wake()
  }
  addEventListener('scroll', onScroll, { passive: true, capture: true })
  // Glass beside an input does not move with it by itself: what can move the input is watched.
  if (alongside) {
    ro.observe(mount)
    if (host.offsetParent) ro.observe(host.offsetParent)
    addEventListener('resize', dirty)
  }
  engine.add(view)

  const destroy = () => {
    engine.remove(view)
    clearTimeout(page.timer)
    clearTimeout(letGo)
    clearTimeout(readLater)
    again.forEach(clearTimeout)
    ctx.clearRect(0, 0, canvas.width, canvas.height)
    io.disconnect()
    ro.disconnect()
    host.removeEventListener('vds-glass-measure', dirty)
    mo.disconnect()
    removeEventListener('scroll', onScroll, { capture: true })
    target.removeEventListener('pointerdown', onDown)
    target.removeEventListener('pointerup', onUp)
    target.removeEventListener('pointercancel', onUp)
    target.removeEventListener('pointerenter', onEnter)
    target.removeEventListener('pointerleave', onLeave)
    delete host.dataset.vdsGlassReady
    delete host.dataset.vdsGlassTone
    delete host.dataset.vdsGlass
    host.removeAttribute('data-vds-glass-flip')
    if (themed) host.removeAttribute('data-theme')
    if (alongside) {
      removeEventListener('resize', dirty)
      const left = (mounts.get(mount) ?? 1) - 1
      mounts.set(mount, left)
      if (!left) mount.removeAttribute('data-vds-glass-mount')
    }
    host.style.removeProperty('--vds-glass-bend')
    for (const b of buds) for (const name of ['--vds-glass-drop-x', '--vds-glass-drop-size', '--vds-glass-drop-out']) b.el.style.removeProperty(name)
    canvas.remove()
    unlit()
  }
  return {
    host,
    // effect.ts puts a canvas back into its host when it is not there. Beside an input it never is:
    // what is handed out says it is, so it is left where it lies. (Until effect.ts asks the layer.)
    canvas: alongside ? (Object.create(canvas, { parentElement: { get: () => host } }) as HTMLCanvasElement) : canvas,
    update: (next) => {
      const before = state.droplet
      tuning = { ...tuning, ...next }
      state = stateOf(material, tuning)
      if (before !== state.droplet && before !== 'none' && state.droplet !== 'none') nodOnce()
      dirty()
    },
    pulse: pulseOnce,
    // The page behind may be another one: a picture that still fits by its place is not good enough.
    refresh: () => {
      page.stale = true
      dirty()
    },
    destroy,
  }
}
