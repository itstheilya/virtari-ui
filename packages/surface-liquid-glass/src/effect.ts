// Draws liquid glass on every Virtari part inside `[data-surface-style="liquid-glass"]`.
//
// One call watches the page: parts that come, go or change their look get, lose or change their
// glass, and so does everything when the mode is switched on or off. Components know nothing of
// it. The renderer (WebGL2) is fetched the first time the mode is on, so an app that never turns
// it on never loads it. Until it is there, and wherever it cannot run, the CSS look stays.

import type { FollowLens, FollowLensKind } from './follow-lens'
import type { GlassLayer } from './layer'
import { GLASS_PARTS, type GlassPart } from './parts'
import { TOUCH, markStill, resolveMode, unmarkStill, type LiquidGlassMode, type LiquidGlassOptions } from './still'

export { useLiquidGlass } from './react'
export { GLASS_PARTS, type GlassPart } from './parts'
export type { GlassLayerOptions, GlassMaterial, GlassOptics } from './layer'
export type { LiquidGlassMode, LiquidGlassOptions } from './still'
export type { GlassLook, GlassSurface } from './face'

const MODE = '[data-surface-style="liquid-glass"]'
const SELECTOR = GLASS_PARTS.map((part) => part.selector).join(',')
/** The parts whose selection or knob travels as a lens (follow-lens.ts), on top of whatever glass they are made of. */
const LENSES: [string, FollowLensKind][] = [
  ['.vds-tabs-list[data-animated="true"]:is([data-variant="segmented"], [data-variant="pills"])', 'track'],
  ['.vds-bottom-nav:not([data-variant="underline"])', 'bar'],
  ['.vds-switch', 'switch'],
  ['.vds-slider', 'slider'],
]
const LENS_SELECTOR = LENSES.map(([selector]) => selector).join(',')
/**
 * Glass over something that keeps drawing looks at it again every `least` ms. On a device that
 * needs long to draw that, the wait grows to `share` times what it took over two frames
 * (`frames`, ms), up to `most`: the glass follows less often, and the page stays free to answer.
 */
const PICTURE = { least: 120, most: 1000, share: 4, frames: 34 }
/** A part's look is read when its glass is made: a change of these makes it anew. */
const LOOK = ['data-variant', 'data-effect', 'data-animation', 'data-surface', 'data-vds-liquid']

/** Light glass of these kinds goes by with the page: it is drawn once. A bar or a pane has the page moving behind it. */
const DRAWN_ONCE = new Set<string | undefined>(['control', 'tinted', 'card'])
/** How far ahead of the screen it is drawn. */
const AHEAD = '70% 0px'
/** Glass is drawn once the page has been left alone for `after` ms, and one part `between` ms after another. Over a shader it looks again after `second` ms. */
const CALM = { after: 480, between: 50, second: 900 }

/** On a liquid glass root whose glass is crystal. */
const CRYSTAL = 'data-vds-glass-crystal'

/** The system asks for solid surfaces: no glass is drawn, and the CSS falls back by itself. */
const PLAIN = '(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)'

const isGlass = (el: Element) => el.closest('[data-surface-style]')?.matches(MODE) === true && !el.closest('[data-vds-liquid="off"]')

/**
 * A phone takes the graphics context of a page in the background, and a driver may drop it. The
 * glass is then made anew on a fresh engine, by itself: at most REVIVE.tries times within
 * REVIVE.within ms, each try REVIVE.wait ms after the last (doubling). Past that the CSS look
 * stays, until the page is next shown again.
 */
const REVIVE = { tries: 3, within: 60_000, wait: 300 }

/**
 * `root`: what to watch. Default: the whole document, overlays included. `mode`: how much of the
 * glass is drawn live (see LiquidGlassMode). The function returned turns the glass off.
 */
export function enableLiquidGlass(root?: Document | HTMLElement | null, { mode = 'auto' }: LiquidGlassOptions = {}): () => void {
  if (typeof window === 'undefined') return () => {}
  const scope = root instanceof HTMLElement ? root : document.documentElement
  const plain = window.matchMedia(PLAIN)
  const layers = new Map<HTMLElement, { layer: GlassLayer; look: string }>()
  const lenses = new Map<HTMLElement, FollowLens>()
  /** Parts that are light glass, and the roots whose glass is crystal. */
  const stills = new Set<HTMLElement>()
  const crystals = new Set<HTMLElement>()
  const touch = window.matchMedia(TOUCH)
  /** Light glass that has been drawn as real glass and when (ms, 0 once it is done with), and what still waits for a calm moment. */
  const drawn = new Map<HTMLElement, number>()
  const waiting = new Set<HTMLElement>()
  let drawing = 0
  let calming = 0
  let moved = 0
  let finger = false
  let create: typeof import('./follow-lens').createGlassLayer | null = null
  let follow: typeof import('./follow-lens').createFollowLens | null = null
  let hush: typeof import('./follow-lens').hushGlass | null = null
  let revive: typeof import('./follow-lens').reviveGlassEngine | null = null
  let unhear: (() => void) | null = null
  /** When the engine was lost or failed to come back, lately (ms). */
  const losses: number[] = []
  let reviving = 0
  let rehearsal = 0
  let gaveUp = false
  let loading = false
  let stopped = false
  let frame = 0

  const lookOf = (el: HTMLElement) => LOOK.map((name) => el.getAttribute(name)).join('|')
  const partOf = (el: HTMLElement): GlassPart | undefined => GLASS_PARTS.find((part) => el.matches(part.selector))

  const rehearse = (draw: () => boolean, tries = 40) => {
    rehearsal = window.setTimeout(() => {
      if (!draw() && tries) rehearse(draw, tries - 1)
    }, 250)
  }
  /** Marks every liquid glass root that is crystal: the stylesheet takes the blur off what scrolls there. */
  const setCrystals = (on: boolean) => {
    const outer = scope.closest<HTMLElement>(MODE)
    const roots = on ? [...(outer ? [outer] : []), ...scope.querySelectorAll<HTMLElement>(MODE)].filter((el) => resolveMode(el, mode) === 'crystal') : []
    const keep = new Set(roots)
    for (const el of crystals) if (!keep.has(el)) letCrystal(el)
    for (const el of roots) {
      crystals.add(el)
      if (!el.hasAttribute(CRYSTAL)) el.setAttribute(CRYSTAL, '')
    }
  }
  const letCrystal = (el: HTMLElement) => {
    el.removeAttribute(CRYSTAL)
    crystals.delete(el)
  }
  /**
   * Light glass that scrolls with the page has the same page behind it for as long as it is there.
   * So it is drawn as real glass, once, before it comes into view: one part at a time, while no
   * finger is down and nothing scrolls. Until then, and where that never comes, the stylesheet's
   * look is there.
   */
  const near = new IntersectionObserver((entries) => {
    for (const { target, isIntersecting } of entries) {
      if (isIntersecting) waiting.add(target as HTMLElement)
      else waiting.delete(target as HTMLElement)
    }
    if (waiting.size) drawNext()
  }, { rootMargin: AHEAD })
  const drawNext = (wait = CALM.between) => {
    if (drawing || stopped) return
    drawing = window.setTimeout(() => {
      drawing = 0
      if (!waiting.size || !create) return
      const now = performance.now()
      if (finger || now - moved < CALM.after || document.hidden) return drawNext(CALM.after)
      const middle = innerHeight / 2
      const away = (el: HTMLElement) => {
        const r = el.getBoundingClientRect()
        return Math.max(0, r.top - middle, middle - r.bottom)
      }
      const next = [...waiting].reduce((best, el) => (away(el) < away(best) ? el : best))
      waiting.delete(next)
      near.unobserve(next)
      if (!stills.has(next) || !next.isConnected) return drawNext()
      drawn.set(next, now)
      sync()
      drawNext()
    }, wait)
  }
  /** Tells the engine that the page is on the move, and when it has come to rest. */
  const stir = () => {
    moved = performance.now()
    if (!drawn.size) return
    hush?.(true)
    calming ||= window.setTimeout(function calm() {
      const left = finger ? CALM.after : CALM.after - (performance.now() - moved)
      if (left > 0) calming = window.setTimeout(calm, left)
      else {
        calming = 0
        hush?.(false)
      }
    }, CALM.after)
  }
  const onFinger = (event: PointerEvent) => {
    finger = event.type === 'pointerdown'
    stir()
  }

  const setStills = (parts: HTMLElement[]) => {
    const keep = new Set<HTMLElement>()
    for (const el of parts) {
      const part = partOf(el)
      const options = part?.options(el)
      if (!options) continue
      keep.add(el)
      stills.add(el)
      markStill(el, part?.still?.(el) ?? 'control', options)
      if (!drawn.has(el) && DRAWN_ONCE.has(el.dataset.vdsGlassStill)) near.observe(el)
    }
    for (const el of stills) {
      if (keep.has(el)) continue
      unmarkStill(el)
      stills.delete(el)
      near.unobserve(el)
      waiting.delete(el)
    }
  }

  const sync = () => {
    frame = 0
    if (stopped) return
    const on = !plain.matches && (scope.closest(MODE) || scope.matches(MODE) || scope.querySelector(MODE))
    setCrystals(!!on)
    const parts = on ? [...scope.querySelectorAll<HTMLElement>(SELECTOR)].filter(isGlass) : []
    const light = (el: HTMLElement) => crystals.has(el.closest<HTMLElement>('[data-surface-style]')!)
    setStills(crystals.size ? parts.filter(light) : [])
    for (const el of drawn.keys()) if (!stills.has(el)) drawn.delete(el)
    const wanted = crystals.size ? parts.filter((el) => !light(el) || drawn.has(el)) : parts
    const lensed = on ? [...scope.querySelectorAll<HTMLElement>(LENS_SELECTOR)].filter(isGlass) : []
    if ((wanted.length || lensed.length) && !create) {
      if (loading) return
      loading = true
      // The layers and the lenses come as one file.
      void import('./follow-lens').then((module) => {
        if (stopped) return
        create = module.createGlassLayer
        follow = module.createFollowLens
        hush = module.hushGlass
        revive = module.reviveGlassEngine
        unhear = module.onGlassEngineLost(lost)
        sync()
        if (waiting.size) drawNext()
        // In crystal glass nothing is drawn before a finger moves a lens: the first draw is not left to that moment.
        if (crystals.size) rehearse(module.rehearseGlass)
      })
      return
    }
    const keep = new Set(wanted)
    let turned = false
    for (const [el, { layer, look }] of layers) {
      if (keep.has(el) && look === lookOf(el)) continue
      layer.destroy()
      layers.delete(el)
      turned = true
    }
    // (A layer takes its marks along as it goes: what turns from drawn to light glass is marked again.)
    if (turned && crystals.size) setStills(parts.filter(light))
    for (const el of wanted) {
      const had = layers.get(el)
      if (had) {
        // React may have written the part's content anew, and the canvas with it.
        if (had.layer.canvas.parentElement !== el) el.append(had.layer.canvas)
        continue
      }
      const options = partOf(el)?.options(el)
      const layer = options && create?.(el, drawn.has(el) ? { ...options, ahead: AHEAD } : options)
      if (layer) layers.set(el, { layer, look: lookOf(el) })
    }
    const lit = new Set(lensed)
    for (const [el, lens] of lenses) {
      if (lit.has(el)) continue
      lens.destroy()
      lenses.delete(el)
    }
    for (const el of lensed) {
      const had = lenses.get(el)
      if (had) {
        for (const node of had.nodes) if (node.parentElement !== el) el.append(node)
        continue
      }
      const kind = LENSES.find(([selector]) => el.matches(selector))?.[1]
      const lens = kind && follow?.(el, kind)
      if (lens) lenses.set(el, lens)
    }
  }
  const drop = () => {
    for (const { layer } of layers.values()) layer.destroy()
    layers.clear()
    for (const lens of lenses.values()) lens.destroy()
    lenses.clear()
  }
  /** Tries for a new engine once the page is in view, and makes the glass anew on it. */
  const retry = () => {
    reviving = 0
    if (stopped || gaveUp) return
    // A page in the background would lose it again: `shown` tries when it is back.
    if (document.hidden) return
    if (revive?.()) return sync()
    lost(true)
  }
  /** The engine is gone and every glass is on its CSS look: what was made is let go of, and a new try is set. */
  function lost(again: boolean) {
    drop()
    const now = performance.now()
    while (losses.length && now - losses[0] > REVIVE.within) losses.shift()
    losses.push(now)
    clearTimeout(reviving)
    reviving = 0
    if (!again || losses.length > REVIVE.tries) {
      gaveUp = true
      return
    }
    reviving = window.setTimeout(retry, REVIVE.wait * 2 ** (losses.length - 1))
  }
  /** The page is shown again: a context taken in the background can be had back now, whatever was tried before. */
  const shown = () => {
    if (document.hidden || stopped || !revive || reviving) return
    if (gaveUp) {
      gaveUp = false
      losses.length = 0
    } else if (!losses.length) return
    reviving = window.setTimeout(retry, 0)
  }
  document.addEventListener('visibilitychange', shown)
  const soon = () => {
    frame ||= requestAnimationFrame(sync)
  }
  const isOurs = (node: Node) => node instanceof HTMLElement && (node.hasAttribute('data-vds-glass-canvas') || node.hasAttribute('data-vds-glass-lens') || node.hasAttribute('data-vds-glass-pill'))
  const watcher = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList' && ![...record.addedNodes, ...record.removedNodes].some((n) => n instanceof Element && (!isOurs(n) || record.removedNodes.length))) continue
      return soon()
    }
  })
  const again = () => {
    if (stills.size) soon()
    for (const { layer } of layers.values()) layer.refresh()
    for (const lens of lenses.values()) lens.refresh()
  }
  const themes = new MutationObserver(again)
  // Something behind the glass has drawn itself (a shader, a canvas): what stands in front of it looks again.
  const drew = new Set<Element>()
  let look = 0
  let pictureWait = PICTURE.least
  const pictured = (event: Event) => {
    if (event.target instanceof Element) drew.add(event.target)
    look ||= window.setTimeout(() => {
      look = 0
      const areas = [...drew].map((el) => el.getBoundingClientRect())
      drew.clear()
      const over = (el: HTMLElement) => {
        const r = el.getBoundingClientRect()
        return areas.some((a) => r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top)
      }
      let any = false
      let once = false
      for (const [el, { layer }] of layers) {
        if (!over(el)) continue
        // Drawn once: it looks a second time, for a shader may have had nothing to show at first.
        // What drifts behind it after that is not worth a frame of the page.
        const born = drawn.get(el)
        if (born !== undefined) {
          const now = performance.now()
          if (!born || once || finger || now - moved < CALM.after || now - born < CALM.second) continue
          drawn.set(el, 0)
          once = true
        }
        layer.refresh()
        any = true
      }
      if (!any) return
      const from = performance.now()
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const late = Math.max(0, performance.now() - from - PICTURE.frames)
        pictureWait = Math.min(PICTURE.most, PICTURE.least + late * PICTURE.share)
      }))
    }, pictureWait)
  }
  watcher.observe(scope, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-surface-style', 'data-vds-liquid-mode', 'data-animated', 'data-position', ...LOOK] })
  // The mode may be said above what is watched, on the document's root.
  if (scope !== document.documentElement) watcher.observe(document.documentElement, { attributes: true, attributeFilter: ['data-vds-liquid-mode', 'data-surface-style'] })
  themes.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme', 'data-brand', 'data-radius', 'data-size', 'dir'] })
  plain.addEventListener('change', soon)
  touch.addEventListener('change', soon)
  // Styles that arrive after the script bring the real colours with them.
  if (document.readyState !== 'complete') window.addEventListener('load', again, { once: true })
  document.addEventListener('vds-picture', pictured)
  document.addEventListener('scroll', stir, { passive: true, capture: true })
  for (const name of ['pointerdown', 'pointerup', 'pointercancel'] as const) window.addEventListener(name, onFinger, true)
  sync()

  return () => {
    clearTimeout(look)
    clearTimeout(rehearsal)
    document.removeEventListener('vds-picture', pictured)
    stopped = true
    clearTimeout(drawing)
    near.disconnect()
    clearTimeout(calming)
    hush?.(false)
    document.removeEventListener('scroll', stir, true)
    for (const name of ['pointerdown', 'pointerup', 'pointercancel'] as const) window.removeEventListener(name, onFinger, true)
    cancelAnimationFrame(frame)
    watcher.disconnect()
    themes.disconnect()
    plain.removeEventListener('change', soon)
    touch.removeEventListener('change', soon)
    setStills([])
    setCrystals(false)
    window.removeEventListener('load', again)
    document.removeEventListener('visibilitychange', shown)
    clearTimeout(reviving)
    unhear?.()
    drop()
  }
}
