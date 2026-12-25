// The glass that moves: the selection of Tabs, SegmentedControl and BottomNav, the knob of a
// Switch and the thumb of a Slider turn into a lens while they are held, dragged or on their way.
//
// The components keep their own mechanics. Where the selection or the knob is comes from them (the
// `--tabs-indicator-*` variables, the indicator's or the thumb's own box), and so does whether it
// is held (`data-held`, `data-dragging`). The lens is drawn there by the shared engine, and at rest
// the flat pill or knob of the component shows again. With reduced motion, `data-motion="none"` or
// no WebGL2 there is no lens: the pill simply moves, as the component moves it.
//
// While a lens is drawn, the host (for a knob: the knob) carries `data-vds-glass-moving`, and a
// track whose labels read as unselected around the lens `data-vds-glass-traveling`.
//
// Notices: THIRD_PARTY_NOTICES.md.

import { drawAround, drawDom } from './page-picture'
import { SPRINGS, clamp, getGlassEngine, lerp, stepSpring, surfaceColorOf, type GlassEngine, type GlassLens, type GlassView, type Rgb, type Spring } from './engine'
import { faceOf } from './face'

// One chunk: whoever loads the lenses has the layers too.
export { createGlassLayer } from './layer'
export { onGlassEngineLost, reviveGlassEngine } from './engine'

/** See `hush` on the engine. */
export const hushGlass = (on: boolean) => getGlassEngine()?.hush(on)
/** See `rehearse` on the engine. True as well where there is no engine. */
export const rehearseGlass = () => getGlassEngine()?.rehearse() ?? true

export type FollowLensKind = 'track' | 'bar' | 'switch' | 'slider'
export type FollowLens = {
  host: HTMLElement
  /** What the lens put into the host. Put back if the host's content is written anew. */
  nodes: HTMLElement[]
  /** Colours or the page behind may have changed. */
  refresh: () => void
  destroy: () => void
}

const spring = (x = 0): Spring => ({ x, v: 0 })
const rgb = (c: readonly number[]): Rgb => [c[0], c[1], c[2]]
const SKIP = 'data-vds-glass-skip'
const visible = (c: string) => !!c && c !== 'transparent' && !/rgba\(.*,\s*0\)$/.test(c) && !/\/\s*0\)$/.test(c)

/** What every lens needs: a canvas the engine draws into, and a picture of what lies under it. */
type Mount = {
  host: HTMLElement
  engine: GlassEngine
  /** Covers the host's padding box. Lens coordinates are measured from its top left. */
  root: HTMLElement
  canvas: HTMLCanvasElement
  ctx: CanvasRenderingContext2D
  /** Motion is turned off for this host. */
  still: () => boolean
  again: () => void
  view: GlassView
  /** The page behind the host and the host's own glass, with `at` (a viewport point) on the context's origin. */
  under: (back: CanvasRenderingContext2D, at: { left: number; top: number }, w: number, h: number) => void
  /** The page is pictured again on the next frame. */
  stale: () => void
  /** What the rim of a clear lens mirrors. */
  reflection: (at: { left: number; top: number }, w: number, h: number, height: number) => NonNullable<GlassLens['reflection']>
  dark: () => boolean
  unmount: () => void
}

function mount(host: HTMLElement): Omit<Mount, 'view'> | null {
  const engine = getGlassEngine()
  const canvas = document.createElement('canvas')
  const ctx = canvas.getContext('2d')
  if (!engine || !ctx) return null
  const root = document.createElement('span')
  root.setAttribute('aria-hidden', 'true')
  root.setAttribute('data-vds-glass-lens', '')
  // Layout containment: the canvas reaches past the host for the lens's swell and shadow, and
  // must not add to what the host can scroll (a tab row would take itself for a scrolling one).
  root.style.cssText = 'position:absolute;inset:0;z-index:2;contain:layout;pointer-events:none'
  canvas.style.cssText = 'position:absolute;max-width:none;pointer-events:none;width:0;height:0'
  // The engine takes a canvas's parent for the glass's host (a press on it lights the glass).
  Object.defineProperty(canvas, 'parentElement', { configurable: true, get: () => (root.isConnected ? host : null) })
  root.append(canvas)
  host.append(root)

  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)')
  const page = { canvas: document.createElement('canvas'), key: '', stale: true }
  const again = () => {
    self.view.dirty = true
    engine.wake()
  }
  const skip = (el: Element) => el === host || el.hasAttribute(SKIP)
  const self = {
    host,
    engine,
    root,
    canvas,
    ctx,
    view: null as unknown as GlassView,
    again,
    still: () => reduced.matches || host.closest('[data-motion="none"], [data-motion="full"]')?.getAttribute('data-motion') === 'none',
    stale: () => {
      page.stale = true
    },
    dark: () => host.dataset.vdsGlassTone === 'dark',
    under: (back: CanvasRenderingContext2D, at: { left: number; top: number }, w: number, h: number) => {
      const dpr = back.getTransform().a
      const key = `${Math.round(at.left)}:${Math.round(at.top)}:${w}:${h}:${dpr}`
      if (page.stale || page.key !== key) {
        page.stale = false
        page.key = key
        page.canvas.width = Math.round(w * dpr)
        page.canvas.height = Math.round(h * dpr)
        const pc = page.canvas.getContext('2d')!
        pc.setTransform(dpr, 0, 0, dpr, 0, 0)
        pc.fillStyle = surfaceColorOf(host.parentElement)
        pc.fillRect(0, 0, w, h)
        drawDom(pc, document.body, {
          origin: at,
          region: { ...at, right: at.left + w, bottom: at.top + h },
          skip,
          onStale: () => {
            page.stale = true
            again()
          },
        })
      }
      back.drawImage(page.canvas, 0, 0, w, h)
      // Glass that a plan leaves to the stylesheet is a fill.
      if ('vdsGlassStill' in host.dataset && !('vdsGlassReady' in host.dataset)) {
        const box = host.getBoundingClientRect()
        const st = getComputedStyle(host)
        back.fillStyle = st.backgroundColor
        back.beginPath()
        back.roundRect(box.left - at.left, box.top - at.top, box.width, box.height, Math.min(parseFloat(st.borderTopLeftRadius) || 0, box.height / 2, box.width / 2))
        back.fill()
        return
      }
      const glass = host.querySelector<HTMLCanvasElement>(':scope > canvas[data-vds-glass-canvas]')
      if (!glass || glass.width < 2) return
      const g = glass.getBoundingClientRect()
      back.drawImage(glass, g.left - at.left, g.top - at.top, g.width, g.height)
    },
    reflection: (at: { left: number; top: number }, w: number, h: number, height: number) => ({
      height,
      paint: (around: CanvasRenderingContext2D, reach: number) => drawAround(around, document.body, { ...at, width: w, height: h }, reach, { skip: (el) => el === root || el.hasAttribute(SKIP), onStale: again }),
    }),
    unmount: () => {
      engine.remove(self.view)
      io.disconnect()
      root.remove()
    },
  }
  const io = new IntersectionObserver(([entry]) => {
    if (self.view) self.view.visible = entry.isIntersecting
  })
  io.observe(host)
  return self
}

/**
 * Paints `root`'s content into `back`, each label in the colour `through` gives it, and the
 * labels alone into `front` in `selected`. `at`: the viewport point on the contexts' origin.
 * `bare`: nothing but glyphs and text (no fills, no lines).
 */
function paintLabels(back: CanvasRenderingContext2D, front: CanvasRenderingContext2D | null, root: HTMLElement, at: { left: number; top: number }, selected: string, through: (own: string) => string, redraw: () => void, bare = false) {
  const walk = (el: Element, alpha: number) => {
    if (el instanceof HTMLCanvasElement || el.hasAttribute('data-vds-glass-lens') || el.hasAttribute('data-vds-glass-pill')) return
    const st = getComputedStyle(el)
    if (st.display === 'none' || st.visibility === 'hidden') return
    const opacity = alpha * Number(st.opacity)
    if (opacity < 0.01) return
    back.globalAlpha = opacity
    if (front) front.globalAlpha = opacity
    const r = el.getBoundingClientRect()
    const x = r.left - at.left
    const y = r.top - at.top
    if (el instanceof SVGSVGElement) {
      if (r.width < 1 || r.height < 1) return
      drawSvg(back, el, through(st.color), x, y, r.width, r.height, redraw)
      if (front) drawSvg(front, el, selected, x, y, r.width, r.height, redraw)
      return
    }
    if (!bare && el !== root && st.display !== 'contents' && r.width > 1 && r.height > 1) {
      const radius = Math.min(parseFloat(st.borderTopLeftRadius) || 0, r.width / 2, r.height / 2)
      if (visible(st.backgroundColor)) {
        back.beginPath()
        back.roundRect(x, y, r.width, r.height, radius)
        back.fillStyle = st.backgroundColor
        back.fill()
      }
      const bw = parseFloat(st.borderTopWidth) || 0
      if (bw > 0 && st.borderTopStyle !== 'none' && visible(st.borderTopColor)) {
        back.beginPath()
        back.roundRect(x + bw / 2, y + bw / 2, r.width - bw, r.height - bw, Math.max(0, radius - bw / 2))
        back.lineWidth = bw
        back.strokeStyle = st.borderTopColor
        back.stroke()
      }
    }
    for (const n of el.childNodes) {
      if (n instanceof Element) walk(n, opacity)
      else if (n.nodeType === Node.TEXT_NODE && n.textContent?.trim()) {
        const range = document.createRange()
        range.selectNodeContents(n)
        const m = range.getBoundingClientRect()
        if (m.width < 1) continue
        // Labels are drawn as the page shows them.
        const raw = n.textContent.trim()
        const text = st.textTransform === 'uppercase' ? raw.toLocaleUpperCase() : st.textTransform === 'lowercase' ? raw.toLocaleLowerCase() : raw
        for (const [ctx, color] of [
          [back, through(st.color)],
          [front, selected],
        ] as const) {
          if (!ctx) continue
          ctx.globalAlpha = opacity
          ctx.font = `${st.fontStyle} ${st.fontWeight} ${st.fontSize} ${st.fontFamily}`
          ctx.letterSpacing = st.letterSpacing === 'normal' ? '0px' : st.letterSpacing
          ctx.direction = st.direction as CanvasDirection
          ctx.textAlign = 'left'
          ctx.textBaseline = 'alphabetic'
          const mt = ctx.measureText(text)
          ctx.fillStyle = color
          ctx.fillText(text, m.left - at.left, m.top - at.top + (m.height - mt.fontBoundingBoxAscent - mt.fontBoundingBoxDescent) / 2 + mt.fontBoundingBoxAscent)
        }
      }
    }
  }
  walk(root, 1)
  back.globalAlpha = 1
  if (front) front.globalAlpha = 1
}

/**
 * The colour `el` has when it is chosen, from the component's own token: while a lens is out the
 * stylesheet shows it as not chosen, and after a change of theme its colour is still on its way.
 */
function chosenColor(el: Element, token: string) {
  const st = getComputedStyle(el)
  return st.getPropertyValue(token).trim() || st.color
}

type Rgba = ReturnType<GlassEngine['resolveColor']>

const luminance = (c: readonly number[]) => {
  const [r, g, b] = c.map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}

const svgCache = new WeakMap<Element, Map<string, HTMLImageElement>>()
function drawSvg(ctx: CanvasRenderingContext2D, el: SVGSVGElement, color: string, x: number, y: number, w: number, h: number, redraw: () => void) {
  let byColor = svgCache.get(el)
  if (!byColor) svgCache.set(el, (byColor = new Map()))
  let img = byColor.get(color)
  if (!img) {
    const clone = el.cloneNode(true) as SVGSVGElement
    clone.removeAttribute('class')
    clone.setAttribute('xmlns', 'http://www.w3.org/2000/svg')
    clone.setAttribute('width', String(w))
    clone.setAttribute('height', String(h))
    clone.style.color = color
    img = new Image()
    img.onload = redraw
    img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`
    byColor.set(color, img)
  }
  if (img.complete && img.naturalWidth) ctx.drawImage(img, x, y, w, h)
}

/** What a clear lens of the kit is, `open` (0 to 1) of the way from a flat pill: the reference's `pressedLens`, in units where the open lens is `tall` high. */
function clearLens(open: number, restUnits: number, k: number, frostAtRest: number, refract = 37) {
  const pc = clamp(open)
  const frost = frostAtRest * (1 - pc)
  const clear = 1 - frost
  return {
    bevel: Math.max(lerp(restUnits * 0.42, 62 * k, pc), 2),
    shadow: 0.12 * lerp(0.55, 1, pc),
    shadowSoftness: 34 * k * lerp(0.6, 1, pc),
    shadowOffset: 22 * k * lerp(0.5, 1, pc),
    strength: pc,
    edgeClear: 0,
    bodyX: 0,
    cursorLight: true,
    pointerLight: true,
    optics: {
      refract: lerp(6, refract, pc) * k * lerp(0.06, 1, clear),
      dispersion: 0.12 * clear,
      blurCenter: lerp(0.35, 4, frost),
      blurEdge: lerp(2.2, 4, frost),
      frost,
    },
  }
}

// ---------------------------------------------------------------------------------------------
// Tabs and SegmentedControl: the clear lens over the track.

/** One option is designed 80 units tall; the optics are scaled to the slider's 120-unit lens. */
const OPTION_UNITS = 80
const OPTICS = (OPTION_UNITS * 1.35) / 120
/** The lens swells while it is open: width +12 %, height +35 %. */
const TRAVEL_W = 0.12
const TRAVEL_H = 0.35

/** How much of a press the light is that a lens lands with. It falls on a label: with more of it the label is lost. */
const LANDING = 0.09

function trackLens(m: Mount): FollowLens {
  const { host, engine, root } = m
  let active = false
  /** The selection last changed by a key: the pill slides flat then, as a key is pressed often. */
  let byKey = false
  let wasTravelling = false
  /** Where the component has its indicator now: its centre, and where it rests. */
  let at: { x: number; y: number; restX: number; restY: number; w: number; h: number } | null = null
  let rtl = false
  let corner = 0
  /** The track is glass of its own: the lens bends it, and the pill is painted under the lens. */
  let overGlass = false
  let color: Rgb = [1, 1, 1]
  let surface: Rgb = [1, 1, 1]
  let track: Rgb = [1, 1, 1]
  let selectedColor = ''
  let pageColor = ''
  let selectedInk: Rgba = [0, 0, 0, 1]
  let pageInk: Rgba = [0, 0, 0, 1]
  let later = 0
  const mw = spring()
  const mh = spring()
  const press = spring()

  const selected = () => host.querySelector<HTMLElement>('[role="tab"][data-state="active"], [role="radio"][data-state="checked"]')
  const vertical = () => host.dataset.orientation === 'vertical'
  const held = () => host.hasAttribute('data-held') || host.hasAttribute('data-dragging')
  const num = (name: string) => parseFloat(host.style.getPropertyValue(`--tabs-indicator-${name}`)) || 0
  const read = () => {
    const w = num('w')
    const h = num('h')
    if (num('ready') !== 1 || w < 2 || h < 2) return null
    // (In RTL the indicator is anchored at the right edge; see useTabsIndicator.)
    const x = num('tx') - (rtl ? w - host.clientWidth : 0) + w / 2
    const y = num('ty') + h / 2
    return { x: x + num('dx'), y: y + num('dy'), restX: x, restY: y, w, h }
  }
  /** How well a colour reads on another. */
  const reads = (c: Rgba, on: Rgb) => {
    const a = luminance([0, 1, 2].map((i) => lerp(on[i], c[i], c[3])))
    const b = luminance(on)
    return (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05)
  }
  /**
   * Under the lens a label takes the selected colour, so the colour is cut to the lens's shape.
   * That colour is made for the pill, and the lens clears: once the track shows through so much
   * that the page's own ink reads better (white of a violet pill on a light page), it takes that.
   * `fill`: how much of the pill is left.
   */
  const inkOn = (fill: number) => {
    if (overGlass) return selectedColor
    const on = [0, 1, 2].map((i) => lerp(track[i], color[i], fill)) as unknown as Rgb
    return reads(selectedInk, on) >= reads(pageInk, on) ? selectedColor : pageColor
  }
  const look = () => {
    const st = getComputedStyle(host)
    const pill = getComputedStyle(host, '::after')
    rtl = st.direction === 'rtl'
    corner = parseFloat(pill.borderTopLeftRadius) || 0
    color = rgb(engine.resolveColor(pill.backgroundColor))
    const s = engine.resolveColor(surfaceColorOf(host.parentElement))
    const t = engine.resolveColor(st.backgroundColor)
    surface = rgb(s)
    track = [lerp(s[0], t[0], t[3]), lerp(s[1], t[1], t[3]), lerp(s[2], t[2], t[3])]
    const glass = host.querySelector<HTMLCanvasElement>(':scope > canvas[data-vds-glass-canvas]')
    overGlass = 'vdsGlassStill' in host.dataset || (!!glass && glass.width > 1 && 'vdsGlassReady' in host.dataset)
    const el = selected()
    if (el) selectedColor = chosenColor(el, '--tabs-trigger-color-active')
    pageColor = st.getPropertyValue('--vds-color-text').trim() || st.color
    selectedInk = engine.resolveColor(selectedColor)
    pageInk = engine.resolveColor(pageColor)
  }
  const stop = () => {
    if (!active) return
    active = wasTravelling = false
    press.x = press.v = 0
    delete host.dataset.vdsGlassMoving
    delete host.dataset.vdsGlassTraveling
    m.again()
    clearTimeout(later)
    later = window.setTimeout(() => !active && look(), 400)
  }
  const start = () => {
    if (active || byKey || !m.view.visible || m.still()) return
    look()
    const now = read()
    if (!now || (!held() && Math.hypot(now.x - now.restX, now.y - now.restY) < 1)) return
    at = now
    mw.x = now.w
    mh.x = now.h
    mw.v = mh.v = 0
    active = true
    m.stale()
    engine.wake()
  }

  m.view = {
    canvas: m.canvas,
    ctx: m.ctx,
    dirty: false,
    visible: false,
    step: (dt, still) => {
      if (!active) return false
      const now = read()
      if (still || !now) {
        stop()
        return false
      }
      const moved = !at || Math.abs(now.x - at.x) + Math.abs(now.y - at.y) > 0.01
      at = now
      const a = stepSpring(mw, now.w, SPRINGS.slide, dt)
      const b = stepSpring(mh, now.h, SPRINGS.slide, dt)
      const far = Math.hypot(now.x - now.restX, now.y - now.restY)
      // The lens stays clear until it is within 6 % of an option's size from where it lands.
      const travelling = !host.hasAttribute('data-dragging') && far > (vertical() ? now.h : now.w) * 0.06
      const holding = held()
      // A lens that arrives by itself is lit softly as it lands.
      if (wasTravelling && !travelling && !holding) engine.light(m.view, { brief: true, much: LANDING })
      wasTravelling = travelling
      const open = holding || travelling
      if (!open) delete host.dataset.vdsGlassTraveling
      else if ('vdsGlassMoving' in host.dataset && !('vdsGlassTraveling' in host.dataset)) host.dataset.vdsGlassTraveling = ''
      const c = stepSpring(press, open ? 1 : 0, SPRINGS.press, dt)
      const moving = a || b || c || moved || far > 0.05
      // It stays for as long as its light does: handed back sooner, the light would go out in one frame.
      if (!moving && !holding && !engine.lit(m.view)) stop()
      return moving
    },
    lens: () => {
      if (!active || !at) return null
      const p = clamp(press.x, -0.12, 1.15)
      const pc = clamp(press.x)
      const padX = 16
      // Room for the larger of the lens and what it is on its way to.
      const tall = Math.max(at.h, mh.x)
      const padTop = Math.round(tall * 0.3 + 6)
      const padBottom = Math.round(tall * 1.1 + 8)
      const o = root.getBoundingClientRect()
      const box = host.getBoundingClientRect()
      // The canvas stays on the part of the row that is in view, however far the row is scrolled.
      const left = box.left + host.clientLeft - o.left - padX
      const top = box.top + host.clientTop - o.top - padTop
      const width = host.clientWidth + 2 * padX
      const height = host.clientHeight + padTop + padBottom
      const cx = at.x - left
      const cy = at.y - top
      const unit = mh.x / OPTION_UNITS
      const swell = 1 + TRAVEL_H * p
      let hx = (mw.x / 2) * (1 + TRAVEL_W * p)
      let hy = (mh.x / 2) * swell
      // A row that scrolls clips what reaches past it: there the lens stays within the track.
      if (!host.hasAttribute('data-fits')) {
        if (vertical()) hx = Math.min(hx, cx - padX, padX + host.clientWidth - cx)
        else hy = Math.min(hy, cy - padTop, padTop + host.clientHeight - cy)
      }
      if (hx < 2 || hy < 2) return null
      const pill = corner >= Math.min(at.w, at.h) / 2 - 0.5
      // The pill's corners, growing with the glass; a pill stays a pill.
      const radius = pill ? 999 : Math.min(corner * swell, hx, hy)
      const glass = clearLens(press.x, OPTION_UNITS, OPTICS, overGlass ? 0 : 1)
      const screen = { left: o.left + left, top: o.top + top }
      return {
        ...glass,
        left,
        top,
        width,
        height,
        unit,
        cx,
        cy,
        hx,
        hy,
        radius,
        // Shading deeper than a square corner would meet in diagonal seams.
        bevel: pill ? glass.bevel : Math.min(glass.bevel, (radius / unit) * 1.2),
        band: pill ? undefined : glass.bevel * 0.35,
        color,
        surface,
        refraction: {
          ...glass.optics,
          magnify: 0.12 * pc,
          dispersion: 0.12 * pc,
          // Over a track of glass the pill is painted under the lens as it clears, so the lens has no flat colour to clear from.
          blurCenter: overGlass ? 0.35 * pc : glass.optics.blurCenter,
          blurEdge: overGlass ? 2.2 * pc : glass.optics.blurEdge,
          paint: (back, front) => {
            m.under(back, screen, width, height)
            if (overGlass && pc < 1) {
              back.globalAlpha = 1 - pc
              // (Asked for here: the theme may have changed since the lens opened.)
              back.fillStyle = getComputedStyle(host, '::after').backgroundColor
              back.beginPath()
              back.roundRect(cx - hx, cy - hy, 2 * hx, 2 * hy, radius)
              back.fill()
              back.globalAlpha = 1
            }
            const ink = inkOn(glass.optics.frost)
            paintLabels(back, front, host, screen, ink, () => ink, m.again)
          },
        },
        reflection: m.reflection(screen, width, height, tall),
        screenX: o.left + at.x,
        screenY: o.top + at.y,
      }
    },
    // The flat pill hides only once the lens has drawn its first frame.
    drawn: () => {
      if (!active || 'vdsGlassMoving' in host.dataset) return
      host.dataset.vdsGlassMoving = ''
      host.dataset.vdsGlassTraveling = ''
    },
    lost: () => stop(),
  }

  const onKey = () => {
    byKey = true
    if (active && !held()) stop()
  }
  const onDown = () => {
    byKey = false
  }
  // The component writes the indicator's place and its hold on the host: that is what the lens follows.
  const watch = new MutationObserver(() => (active ? engine.wake() : start()))
  watch.observe(host, { attributes: true, attributeFilter: ['style', 'data-held', 'data-dragging'] })
  host.addEventListener('keydown', onKey, true)
  host.addEventListener('pointerdown', onDown, true)
  engine.add(m.view)
  look()

  return {
    host,
    nodes: [root],
    refresh: () => {
      m.stale()
      look()
      if (active) return m.again()
      // (After a change of theme or tone the label's colour is still on its way.)
      clearTimeout(later)
      later = window.setTimeout(() => !active && look(), 400)
      m.again()
    },
    destroy: () => {
      stop()
      clearTimeout(later)
      watch.disconnect()
      host.removeEventListener('keydown', onKey, true)
      host.removeEventListener('pointerdown', onDown, true)
      m.unmount()
    },
  }
}

// ---------------------------------------------------------------------------------------------
// BottomNav: the selection lifts into the lens of a tab bar.

/** A spring as its period (seconds) and its damping (1 = no bounce). */
type Period = { response: number; damping: number }
const BAR = {
  settle: { response: 0.4, damping: 0.85 },
  follow: { response: 0.2, damping: 0.85 },
  size: { response: 0.25, damping: 1 },
  /** Lifted, the lens is this much wider and taller than the resting pill (px), and magnifies by this much. */
  lift: 16,
  magnify: 0.16,
  rise: { response: 0.25, damping: 1 },
  fade: { response: 0.4, damping: 1 },
  /** Up for this long (seconds) at the least, however short the press. */
  hang: 0.22,
  /** Let go, the lens stays up until it is this near its tab (px). */
  near: 8,
  /** The pill reaches this far past its tab at each side, and stays this far inside the bar (px). */
  over: 4,
  /** The lens's canvas past the bar: at its sides, above it, and below it for its shadow (px). */
  pad: { x: 32, top: 20, bottom: 44 },
  /** From here on the lens covers what is under it, and the tabs read as unchosen around it. */
  covers: 0.25,
  /** The lens is shaded as the track's lens is when it is open. */
  shade: (80 * 1.35) / 120,
}
/** `unit`: how many px one of the spring's own units is on screen. Within a hundredth of a px, and nearly still, it rests. */
const stepPeriod = (s: Spring, target: number, { response, damping }: Period, dt: number, unit = 1) => {
  const moving = stepSpring(s, target, { omega: (2 * Math.PI) / response, zeta: damping }, dt)
  if (!moving || Math.abs(s.x - target) * unit >= 0.01 || Math.abs(s.v) * unit >= 0.2) return moving
  s.x = target
  s.v = 0
  return false
}

function barLens(m: Mount): FollowLens {
  const { host, engine, root, canvas } = m
  // The resting selection, under the items' content.
  const pill = document.createElement('span')
  pill.setAttribute('aria-hidden', 'true')
  pill.setAttribute('data-vds-glass-pill', '')
  pill.style.cssText = 'position:absolute;left:0;top:0;z-index:0;pointer-events:none;border-radius:999px;display:none'
  host.append(pill)
  canvas.style.opacity = '0'

  type Slot = { el: HTMLElement; x: number; y: number; w: number; h: number; off: boolean }
  let slots: Slot[] = []
  let index = -1
  const x = spring()
  const w = spring()
  const lift = spring()
  const clear = spring()
  let goal = 0
  let wide = 0
  let how: Period = BAR.settle
  let raised = false
  let raisedFor = 0
  let lowering = false
  /** The last thing done to the bar was done with a pointer: only then does the selection lift on its way. */
  let pointed = false
  let hold: { id: number; index: number; from: number; over: number; touch: boolean; dragged: boolean } | null = null
  /** The bar has chosen for a finger: a click the browser still makes of that touch is not a second choice. */
  let chose = false
  let now: { x: number; y: number; w: number; h: number; up: number; size: number } | null = null
  let stopDriving: (() => void) | null = null
  let lost = false
  let accent = ''
  const labels = { canvas: document.createElement('canvas'), stale: true }

  /** The component's own indicator, where it has one that travels (and can be dragged): the lens goes where it goes. */
  const guide = () => {
    const el = host.querySelector<HTMLElement>(':scope > .vds-bottom-nav__sliding-indicator[data-measured="true"]')
    return el && host.dataset.variant !== 'underline' ? el : null
  }
  const guideX = () => {
    const el = guide()
    if (!el) return null
    const r = el.getBoundingClientRect()
    return r.left + r.width / 2 - root.getBoundingClientRect().left
  }
  const heldByGuide = () => host.hasAttribute('data-held') || host.hasAttribute('data-dragging')
  /** Where `el` sits in the host, untouched by presses and other transforms. */
  const offsetIn = (el: HTMLElement) => {
    let left = 0
    let top = 0
    for (let node: HTMLElement | null = el; node && node !== host; node = node.offsetParent as HTMLElement | null) {
      left += node.offsetLeft
      top += node.offsetTop
    }
    return { left, top }
  }
  const measure = () => {
    const tall = host.clientHeight
    slots = [...host.querySelectorAll<HTMLElement>('.vds-bottom-nav__item')].map((el) => {
      const o = offsetIn(el)
      const h = Math.min(el.offsetHeight, tall - 2 * BAR.over)
      return { el, x: o.left + el.offsetWidth / 2, y: o.top + el.offsetHeight / 2, w: el.offsetWidth + 2 * BAR.over, h, off: el.matches(':disabled, [aria-disabled="true"]') }
    })
  }
  const chosen = () => slots.findIndex((s) => s.el.dataset.active === 'true')
  const place = (at: { x: number; y: number; w: number; h: number } | null, opacity = 1) => {
    if (!at || at.w < 2) {
      pill.style.display = 'none'
      return
    }
    pill.style.display = ''
    pill.style.width = `${at.w.toFixed(2)}px`
    pill.style.height = `${at.h.toFixed(2)}px`
    pill.style.translate = `${(at.x - at.w / 2).toFixed(2)}px ${(at.y - at.h / 2).toFixed(2)}px`
    pill.style.opacity = opacity.toFixed(3)
  }
  /** At rest the pill is on the chosen tab (or wherever the component's own indicator is). */
  const rest = () => {
    const s = slots[index]
    if (!s) return place(null)
    x.x = goal = guideX() ?? s.x
    w.x = wide = s.w
    x.v = w.v = 0
    place({ x: x.x, y: s.y, w: s.w, h: s.h })
  }
  const stop = () => {
    stopDriving?.()
    stopDriving = null
    now = null
    raised = lowering = false
    lift.x = lift.v = clear.x = clear.v = 0
    delete host.dataset.vdsGlassMoving
    canvas.style.opacity = '0'
    rest()
    m.again()
  }
  const step = (dt: number) => {
    const s = slots[hold ? hold.over : index]
    const led = guideX()
    if (!s || lost) {
      stop()
      return false
    }
    let a: boolean
    if (led !== null) {
      a = Math.abs(led - x.x) > 0.01
      x.x = led
      x.v = 0
      goal = slots[index]?.x ?? led
    } else a = stepPeriod(x, goal, how, dt)
    const b = stepPeriod(w, wide, BAR.size, dt)
    const holding = !!hold || (led !== null && heldByGuide())
    const want = holding || (pointed && Math.abs(x.x - goal) >= BAR.near)
    if (want && !m.still() && m.view.visible) {
      if (!raised) raisedFor = 0
      raised = true
      lowering = false
    } else if (raised) lowering = true
    raisedFor += dt
    if (lowering && raisedFor >= BAR.hang) raised = lowering = false
    const c = stepPeriod(lift, raised ? 1 : 0, BAR.rise, dt, BAR.lift)
    const d = stepPeriod(clear, raised ? 1 : 0, raised ? BAR.rise : BAR.fade, dt, 2)
    if (!(a || b || c || d || lowering || holding)) {
      stop()
      return false
    }
    const up = clamp(clear.x)
    now = { x: x.x, y: s.y, w: w.x + BAR.lift * lift.x, h: s.h + BAR.lift * lift.x, up, size: lift.x }
    place(now, 1 - up)
    canvas.style.opacity = Math.min(1, up / BAR.covers).toFixed(3)
    if (up >= BAR.covers !== 'vdsGlassMoving' in host.dataset) host.toggleAttribute('data-vds-glass-moving', up >= BAR.covers)
    return true
  }
  const run = () => {
    stopDriving ??= engine.drive(step)
    engine.wake()
  }
  /** The labels under the lens are in the colour of a chosen tab, in the theme there is now. */
  const ink = () => {
    const el = slots[Math.max(0, chosen())]?.el
    const next = el ? chosenColor(el, '--item-color-active') : ''
    if (next === accent) return
    accent = next
    labels.stale = true
  }
  /** The chosen tab or the layout may have changed. */
  const sync = () => {
    measure()
    const i = chosen()
    if (hold) return
    const from = index
    index = i
    if (i >= 0 && !stopDriving) {
      ink()
    }
    wide = slots[i]?.w ?? wide
    if (guide()) {
      // The component moves its indicator next, and the pill goes with it.
      if (!stopDriving) rest()
      return
    }
    if (i < 0 || from < 0 || i === from || m.still()) {
      if (i === from && stopDriving) goal = slots[i]?.x ?? goal
      else if (stopDriving) stop()
      else rest()
      return
    }
    goal = slots[i].x
    how = BAR.settle
    labels.stale = true
    run()
  }

  m.view = {
    canvas,
    ctx: m.ctx,
    dirty: false,
    visible: false,
    step: () => !!now,
    lens: () => {
      const f = now
      if (!f || f.up < 0.002) return null
      const { pad } = BAR
      const o = root.getBoundingClientRect()
      const wideBar = host.clientWidth
      const tall = host.clientHeight
      const width = wideBar + 2 * pad.x
      const height = tall + pad.top + pad.bottom
      const screen = { left: o.left - pad.x, top: o.top - pad.top }
      const dark = m.dark()
      const cx = pad.x + f.x
      const cy = pad.top + f.y
      return {
        left: -pad.x,
        top: -pad.top,
        width,
        height,
        // Shaded as the track's lens is when open: designed for a lens 120 units tall over an option of 80.
        unit: (f.h - BAR.lift * f.size) / 80,
        cx,
        cy,
        hx: f.w / 2,
        hy: f.h / 2,
        radius: 999,
        bodyX: 0,
        face: faceOf('frosted', f.w, f.h, dark),
        bevel: 62 * BAR.shade,
        shadow: 0.12,
        shadowSoftness: 34 * BAR.shade,
        shadowOffset: 22 * BAR.shade,
        cursorLight: true,
        pointerLight: true,
        strength: Math.max(f.up, 1e-4),
        color: [1, 1, 1],
        surface: [1, 1, 1],
        edgeClear: 0,
        refraction: {
          paint: (back, front) => {
            m.under(back, screen, width, height)
            if (f.up < 1) {
              back.globalAlpha = 1 - f.up
              back.fillStyle = getComputedStyle(pill).backgroundColor
              back.beginPath()
              back.roundRect(cx - f.w / 2, cy - f.h / 2, f.w, f.h, Math.min(f.w, f.h) / 2)
              back.fill()
              back.globalAlpha = 1
            }
            if (labels.stale) {
              labels.stale = false
              const dpr = front.getTransform().a
              labels.canvas.width = Math.max(1, Math.round(wideBar * dpr))
              labels.canvas.height = Math.max(1, Math.round(tall * dpr))
              const lc = labels.canvas.getContext('2d')!
              lc.setTransform(dpr, 0, 0, dpr, 0, 0)
              // The tabs in the chosen colour, without fills: the lens magnifies them, and not the bar.
              paintLabels(lc, null, host, o, accent, () => accent, () => {
                labels.stale = true
                m.again()
              }, true)
            }
            front.drawImage(labels.canvas, pad.x, pad.top, wideBar, tall)
          },
          refract: 0,
          magnify: 0,
          dispersion: 0,
          tab: { lift: Math.max(f.up, 1e-4), size: f.size, zoom: 1 + BAR.magnify * f.size, dark },
          blurCenter: 0,
          blurEdge: 0,
          frost: 0,
        },
        reflection: m.reflection(screen, width, height, tall),
        screenX: o.left + f.x,
        screenY: o.top + f.y,
      }
    },
    lost: () => {
      lost = true
      hold = null
      stop()
    },
  }

  // Press, drag, release, where the component has no indicator of its own to drag. The pointer is
  // not captured: a tap still clicks the tab.
  const onMove = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return
    const way = e.clientX - hold.from
    if (!hold.dragged && Math.abs(way) < (hold.touch ? 8 : 4)) return
    hold.dragged = true
    const px = e.clientX - root.getBoundingClientRect().left
    const live = slots.map((s, i) => ({ s, i })).filter(({ s }) => !s.off)
    hold.over = live.reduce((best, c) => (Math.abs(c.s.x - px) < Math.abs(best.s.x - px) ? c : best), live[0]).i
    const half = slots[hold.over].w / 2
    goal = clamp(slots[hold.index].x + way, half, Math.max(half, host.clientWidth - half))
    wide = slots[hold.over].w
    how = BAR.follow
    run()
  }
  const letGo = () => {
    removeEventListener('pointermove', onMove)
    removeEventListener('pointerup', onUp)
    removeEventListener('pointercancel', onUp)
  }
  const onUp = (e: PointerEvent) => {
    if (!hold || e.pointerId !== hold.id) return
    const { over, dragged, touch, index: from } = hold
    hold = null
    letGo()
    if (e.type === 'pointerup') {
      index = over
      // Let go on another tab than the press began on, the browser clicks neither. A finger that
      // has moved gets no click at all.
      if (dragged && (touch || over !== from)) {
        slots[over].el.click()
        chose = touch
      }
      // A choice its owner turned down: the selection goes back.
      requestAnimationFrame(() => requestAnimationFrame(sync))
    }
    goal = slots[index]?.x ?? goal
    wide = slots[index]?.w ?? wide
    how = BAR.settle
    run()
  }
  const onClick = (e: MouseEvent) => {
    if (!chose || !e.isTrusted || e.detail === 0) return
    chose = false
    e.preventDefault()
    e.stopPropagation()
  }
  const onDown = (e: PointerEvent) => {
    chose = false
    pointed = true
    page()
    if (guide() || e.button !== 0 || hold || lost || m.still() || !m.view.visible) return
    measure()
    const i = slots.findIndex((s) => e.target instanceof Node && s.el.contains(e.target))
    if (i < 0 || slots[i].off) return
    if (!stopDriving) {
      index = chosen()
      if (index < 0) {
        // Nothing chosen yet: the lens rises where the press lands.
        x.x = slots[i].x
        w.x = slots[i].w
      } else rest()
    }
    hold = { id: e.pointerId, index: i, from: e.clientX, over: i, touch: e.pointerType === 'touch', dragged: false }
    goal = slots[i].x
    wide = slots[i].w
    how = BAR.settle
    addEventListener('pointermove', onMove)
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', onUp)
    run()
  }
  const page = () => {
    m.stale()
    labels.stale = true
    ink()
  }
  const onKey = () => {
    pointed = false
  }
  const onDragStart = (e: DragEvent) => {
    if (hold) e.preventDefault()
  }
  const watch = new MutationObserver((records) => {
    const led = guide()
    let moved = false
    let changed = false
    for (const r of records) {
      if (r.target === pill || r.target === root || r.target === canvas) continue
      if (r.type === 'attributes' && (r.attributeName === 'style' || r.target === host)) moved ||= !!led && (r.target === led || r.target === host)
      else changed = true
    }
    if (changed) sync()
    if (moved) run()
  })
  watch.observe(host, { subtree: true, childList: true, attributes: true, attributeFilter: ['style', 'data-active', 'data-measured', 'data-held', 'data-dragging', 'aria-disabled', 'disabled'] })
  const resize = new ResizeObserver(() => {
    labels.stale = true
    m.stale()
    if (stopDriving) measure()
    else sync()
  })
  resize.observe(host)
  host.addEventListener('pointerdown', onDown)
  host.addEventListener('keydown', onKey, true)
  host.addEventListener('dragstart', onDragStart)
  host.addEventListener('click', onClick, true)
  host.dataset.vdsGlassLensed = ''
  engine.add(m.view)
  engine.prepare()
  sync()

  return {
    host,
    nodes: [pill, root],
    refresh: () => {
      page()
      if (!stopDriving) sync()
      m.again()
    },
    destroy: () => {
      hold = null
      letGo()
      stopDriving?.()
      stopDriving = null
      watch.disconnect()
      resize.disconnect()
      host.removeEventListener('pointerdown', onDown)
      host.removeEventListener('keydown', onKey, true)
      host.removeEventListener('dragstart', onDragStart)
      host.removeEventListener('click', onClick, true)
      delete host.dataset.vdsGlassMoving
      delete host.dataset.vdsGlassLensed
      pill.remove()
      m.unmount()
    },
  }
}

// ---------------------------------------------------------------------------------------------
// Switch and Slider: the knob opens into a wide clear lens over the track.

function knobLens(m: Mount, slider: boolean): FollowLens {
  const { host, engine, root } = m
  let active = false
  /** A pointer is down on the switch. */
  let pressed = false
  let knob: HTMLElement | null = null
  let marked: HTMLElement | null = null
  let color: Rgb = [1, 1, 1]
  let line: { color: Rgb; width: number } | null = null
  let surface: Rgb = [1, 1, 1]
  const press = spring()

  // A slider's thumb in hand is the focused one: the primitive focuses it on press.
  const pick = () => host.querySelector<HTMLElement>(slider ? '.vds-slider-thumb:focus' : '.vds-switch-thumb') ?? host.querySelector<HTMLElement>(slider ? '.vds-slider-thumb' : '.vds-switch-thumb')
  const held = () => (slider ? host.hasAttribute('data-held') : pressed || host.hasAttribute('data-dragging'))
  /** A switch's knob is on its way across: further than 8 % of the way from where it rests. */
  const crossing = (cx: number, box: DOMRect) => {
    if (slider || !knob || host.hasAttribute('data-dragging')) return false
    const half = knob.offsetWidth / 2 + host.clientLeft
    const on = host.getAttribute('data-state') === 'checked'
    const rtl = getComputedStyle(host).direction === 'rtl'
    const goal = on !== rtl ? box.right - half : box.left + half
    return Math.abs(cx - goal) > 0.08 * (box.width - 2 * half)
  }
  const unmark = () => {
    marked?.removeAttribute('data-vds-glass-moving')
    marked = null
  }
  const stop = () => {
    if (!active) return
    active = false
    press.x = press.v = 0
    unmark()
    m.again()
  }
  const start = () => {
    if (active || !m.view.visible || m.still() || host.matches(':disabled, [data-disabled]')) return
    knob = pick()
    if (!knob) return
    // Read with the knob as it rests: not cleared by the press, not yet hidden by the lens.
    const st = getComputedStyle(knob)
    const fill = engine.resolveColor(st.backgroundColor)
    color = fill[3] > 0.05 ? rgb(fill) : [1, 1, 1]
    const bw = parseFloat(st.borderTopWidth) || 0
    line = bw > 0 && visible(st.borderTopColor) ? { color: rgb(engine.resolveColor(st.borderTopColor)), width: bw } : null
    surface = rgb(engine.resolveColor(surfaceColorOf(host.parentElement)))
    active = true
    m.stale()
    engine.wake()
  }

  m.view = {
    canvas: m.canvas,
    ctx: m.ctx,
    dirty: false,
    visible: false,
    step: (dt, still) => {
      if (!active) return false
      const next = pick()
      if (next !== knob && marked) unmark()
      knob = next
      if (still || !knob) {
        stop()
        return false
      }
      const r = knob.getBoundingClientRect()
      const open = held() || crossing(r.left + r.width / 2, host.getBoundingClientRect())
      const moving = stepSpring(press, open ? 1 : 0, SPRINGS.press, dt)
      if (!moving && !open) stop()
      // The knob moves by the component's own springs and transitions: the lens looks on every frame while it is up.
      return active
    },
    lens: () => {
      if (!active || !knob) return null
      const rest = { w: knob.offsetWidth, h: knob.offsetHeight }
      if (rest.w < 2 || rest.h < 2) return null
      const p = clamp(press.x, -0.12, 1.15)
      const pc = clamp(press.x)
      // The reference's proportions: the lens of a switch is 1.55 × its knob, that of a slider 120 over 68, and both are wide.
      const tall = rest.h * (slider ? 120 / 68 : 1.6)
      const wide = slider ? tall * (245 / 120) : Math.min(tall * (125 / 79), host.offsetWidth * (125 / 137))
      const unit = tall / 120
      // A slider's thumb gives way to its own speed, as the component stretches it.
      const stretch = slider ? parseFloat(knob.style.getPropertyValue('--_slider-stretch')) || 0 : 0
      const hx = lerp(rest.w / 2, wide / 2, p) * (1 + stretch)
      const hy = lerp(rest.h / 2, tall / 2, p) * (1 - stretch * 0.45)
      const padX = Math.round(wide / 2 + tall * 0.45 + 4)
      const padTop = Math.round(tall * 0.75)
      const padBottom = Math.round(tall * 1.25)
      const o = root.getBoundingClientRect()
      const r = knob.getBoundingClientRect()
      const width = root.offsetWidth + 2 * padX
      const height = root.offsetHeight + padTop + padBottom
      const screen = { left: o.left - padX, top: o.top - padTop }
      const cx = r.left + r.width / 2 - screen.left
      const cy = r.top + r.height / 2 - screen.top
      const glass = clearLens(press.x, rest.h / unit, 1, 1, slider ? 37 : 39.5)
      return {
        ...glass,
        left: -padX,
        top: -padTop,
        width,
        height,
        unit,
        cx,
        cy,
        hx,
        hy,
        radius: 999,
        // Only clear glass casts a shadow; the flat knob sits on its track.
        shadow: glass.shadow * pc,
        color,
        surface,
        border: line?.color,
        borderWidth: line?.width,
        borderAlpha: line ? 1 - pc : undefined,
        refraction: {
          ...glass.optics,
          magnify: 0,
          // Over a switch the glass shows the whole track, drawn in a little, with the page around it;
          // only the last few px at the rim look back in, and carry the track's color round the lens.
          bezel: slider ? undefined : { depth: Math.max(0.01, 0.12 * tall * pc), bend: 0.62 * tall * pc, zoom: lerp(1, 0.84, pc), split: 0.02 },
          paint: (back) => {
            m.under(back, screen, width, height)
            const fill = (el: Element | null, colour?: string, clip?: DOMRect) => {
              if (!el) return
              const st = getComputedStyle(el)
              const b = el.getBoundingClientRect()
              const c = colour ?? st.backgroundColor
              if (!visible(c) || b.width < 1 || b.height < 1) return
              back.save()
              if (clip) {
                back.beginPath()
                back.roundRect(clip.left - screen.left, clip.top - screen.top, clip.width, clip.height, Math.min(clip.width, clip.height) / 2)
                back.clip()
              }
              back.globalAlpha = Number(st.opacity)
              back.fillStyle = c
              back.beginPath()
              back.roundRect(b.left - screen.left, b.top - screen.top, b.width, b.height, Math.min(parseFloat(st.borderTopLeftRadius) || 0, b.width / 2, b.height / 2))
              back.fill()
              back.restore()
            }
            if (!slider) return fill(host)
            const groove = host.querySelector('.vds-slider-track')
            fill(groove)
            // While the thumbs glide the component paints the range as a clipped strip in this colour.
            fill(host.querySelector('.vds-slider-range'), host.style.getPropertyValue('--_slider-range-bg') || undefined, groove?.getBoundingClientRect())
          },
        },
        reflection: m.reflection(screen, width, height, tall),
        screenX: r.left + r.width / 2,
        screenY: r.top + r.height / 2,
      }
    },
    // The flat knob hides only once the lens has drawn its first frame.
    drawn: () => {
      if (!active || !knob || marked === knob) return
      unmark()
      marked = knob
      knob.setAttribute('data-vds-glass-moving', '')
    },
    lost: () => stop(),
  }

  const onUp = () => {
    pressed = false
    removeEventListener('pointerup', onUp)
    removeEventListener('pointercancel', onUp)
    engine.wake()
  }
  const onDown = (e: PointerEvent) => {
    if (e.button !== 0 || host.matches(':disabled')) return
    pressed = true
    addEventListener('pointerup', onUp)
    addEventListener('pointercancel', onUp)
    start()
  }
  // A switch turned by a key or from outside crosses its track too; a slider's lens is for the hand alone.
  const watch = new MutationObserver(() => (active ? engine.wake() : (slider ? host.hasAttribute('data-held') : true) && start()))
  watch.observe(host, { attributes: true, attributeFilter: slider ? ['data-held'] : ['data-state', 'data-dragging'] })
  if (!slider) host.addEventListener('pointerdown', onDown)
  engine.add(m.view)

  return {
    host,
    nodes: [root],
    refresh: () => {
      m.stale()
      m.again()
    },
    destroy: () => {
      stop()
      watch.disconnect()
      host.removeEventListener('pointerdown', onDown)
      onUp()
      m.unmount()
    },
  }
}

/** Puts a lens on `host` that follows its selection or knob. Null where WebGL2 is missing. */
export function createFollowLens(host: HTMLElement, kind: FollowLensKind): FollowLens | null {
  const m = mount(host) as Mount | null
  if (!m) return null
  return kind === 'track' ? trackLens(m) : kind === 'bar' ? barLens(m) : knobLens(m, kind === 'slider')
}
