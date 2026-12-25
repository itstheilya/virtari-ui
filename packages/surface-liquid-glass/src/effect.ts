// Draws liquid glass on every Virtari part inside `[data-surface-style="liquid-glass"]`.
//
// One call watches the page: parts that come, go or change their look get, lose or change their
// glass, and so does everything when the mode is switched on or off. Components know nothing of
// it. The renderer (WebGL2) is fetched the first time the mode is on, so an app that never turns
// it on never loads it. Until it is there, and wherever it cannot run, the CSS look stays.

import type { FollowLens, FollowLensKind } from './follow-lens'
import type { GlassLayer, GlassLayerOptions } from './layer'
import { GLASS_PARTS, type GlassPart } from './parts'

export { useLiquidGlass } from './react'
export { GLASS_PARTS, type GlassPart } from './parts'
export type { GlassLayerOptions, GlassMaterial, GlassOptics } from './layer'
export type { GlassLook, GlassSurface } from './face'

/** Decides which parts are not drawn live. The way in for a mode that builds on this one. */
export type GlassPlan = (host: GlassPlanHost) => {
  /** The parts to draw now, of all parts there are. `on`: whether glass may be drawn at all. */
  choose: (parts: HTMLElement[], on: boolean) => HTMLElement[]
  /** A layer takes its marks along as it goes: the plan sets its own again. */
  mark: (parts: HTMLElement[]) => void
  /** Says more about the glass of one part. */
  options?: (el: HTMLElement) => GlassLayerOptions | undefined
  /** Whether a drawn part looks again at what moves behind it by itself. */
  looks?: (el: HTMLElement) => boolean
  /** The renderer has arrived. */
  ready?: () => void
  /** The theme or the direction has changed. */
  turned?: () => void
  stop: () => void
}
export type GlassPlanHost = {
  scope: HTMLElement
  /** Matches a liquid glass root. */
  root: string
  part: (el: HTMLElement) => GlassPart | undefined
  /** Goes over the page again, at once or with the next frame. */
  sync: () => void
  soon: () => void
  /** The renderer, once it is there. */
  engine: () => typeof import('./follow-lens') | null
}
export type LiquidGlassOptions = {
  /** From a mode that builds on this one. */
  plan?: GlassPlan
}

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
/**
 * The page behind the glass was given other content (a new route, a list, a skeleton that leaves).
 * Glass over it looks again `after` ms later and, for what comes in with a fade or shifts the
 * page as it loads, once more when nothing has changed for `settled` ms. Not within `scroll` ms of a
 * scroll: a long list that builds its rows as it goes by is not a new page.
 */
const SWAP = { after: 60, settled: 700, scroll: 160 }
/** A part's look is read when its glass is made: a change of these makes it anew. */
const LOOK = ['data-variant', 'data-effect', 'data-animation', 'data-surface', 'data-vds-liquid']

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
 * `root`: what to watch. Default: the whole document, overlays included.
 * The function returned turns the glass off.
 */
export function enableLiquidGlass(root?: Document | HTMLElement | null, { plan: makePlan }: LiquidGlassOptions = {}): () => void {
  if (typeof window === 'undefined') return () => {}
  const scope = root instanceof HTMLElement ? root : document.documentElement
  const plain = window.matchMedia(PLAIN)
  const layers = new Map<HTMLElement, { layer: GlassLayer; look: string }>()
  const lenses = new Map<HTMLElement, FollowLens>()
  let create: typeof import('./follow-lens').createGlassLayer | null = null
  let follow: typeof import('./follow-lens').createFollowLens | null = null
  let engine: typeof import('./follow-lens') | null = null
  let revive: typeof import('./follow-lens').reviveGlassEngine | null = null
  let unhear: (() => void) | null = null
  /** When the engine was lost or failed to come back, lately (ms). */
  const losses: number[] = []
  let reviving = 0
  let gaveUp = false
  let loading = false
  let stopped = false
  let frame = 0

  const lookOf = (el: HTMLElement) => LOOK.map((name) => el.getAttribute(name)).join('|')
  const partOf = (el: HTMLElement): GlassPart | undefined => GLASS_PARTS.find((part) => el.matches(part.selector))

  const sync = () => {
    frame = 0
    if (stopped) return
    const on = !plain.matches && (scope.closest(MODE) || scope.matches(MODE) || scope.querySelector(MODE))
    const parts = on ? [...scope.querySelectorAll<HTMLElement>(SELECTOR)].filter(isGlass) : []
    const wanted = plan ? plan.choose(parts, !!on) : parts
    const lensed = on ? [...scope.querySelectorAll<HTMLElement>(LENS_SELECTOR)].filter(isGlass) : []
    if ((wanted.length || lensed.length) && !create) {
      if (loading) return
      loading = true
      // The layers and the lenses come as one file.
      void import('./follow-lens').then((module) => {
        if (stopped) return
        create = module.createGlassLayer
        follow = module.createFollowLens
        engine = module
        revive = module.reviveGlassEngine
        unhear = module.onGlassEngineLost(lost)
        sync()
        plan?.ready?.()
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
    if (turned) plan?.mark(parts)
    for (const el of wanted) {
      const had = layers.get(el)
      if (had) {
        // React may have written the part's content anew, and the canvas with it.
        if (had.layer.canvas.parentElement !== el) el.append(had.layer.canvas)
        continue
      }
      const options = partOf(el)?.options(el)
      const layer = options && create?.(el, { ...options, ...plan?.options?.(el) })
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
    let any = false
    for (const record of records) {
      if (record.type === 'childList') {
        const nodes = [...record.addedNodes, ...record.removedNodes].filter((n) => n instanceof Element)
        if (!nodes.some((n) => !isOurs(n) || record.removedNodes.length)) continue
        if (nodes.some((n) => !isOurs(n))) swap(record)
      }
      any = true
    }
    if (any) soon()
  })
  /** Where the page has been given other content since the glass last looked. */
  const swaps = new Set<Element>()
  let swapping = 0
  let settling = 0
  let scrolledAt = -SWAP.scroll
  const swap = ({ target, addedNodes, removedNodes }: Pick<MutationRecord, 'target' | 'addedNodes' | 'removedNodes'>) => {
    // What is put in the body itself, or taken from it, is an overlay: it lies above the page, not behind its glass.
    if (!layers.size || target === document.body || !(target instanceof Element)) return
    // What was taken away has no place any more: it was somewhere in its parent.
    if (removedNodes.length) swaps.add(target)
    else for (const node of addedNodes) if (node instanceof Element) swaps.add(node)
    lookBehind()
  }
  const lookBehind = () => {
    swapping ||= window.setTimeout(function look() {
      const left = SWAP.scroll - (performance.now() - scrolledAt)
      if (left > 0) {
        swapping = window.setTimeout(look, left)
        return
      }
      swapping = 0
      lookAgain(swaps)
    }, SWAP.after)
    clearTimeout(settling)
    settling = window.setTimeout(() => {
      lookAgain(swaps)
      swaps.clear()
    }, SWAP.settled)
  }
  /** Glass in front of one of these takes a new picture of the page. What changed inside a part lies on its glass, not behind it. */
  const lookAgain = (changed: Iterable<Element>) => {
    const areas = [...changed].filter((el) => el.isConnected).map((el) => ({ el, box: el.getBoundingClientRect() }))
    if (!areas.length) return
    for (const [el, { layer }] of layers) {
      const r = el.getBoundingClientRect()
      if (areas.some(({ el: at, box }) => !el.contains(at) && r.left < box.right && r.right > box.left && r.top < box.bottom && r.bottom > box.top)) layer.refresh()
    }
  }
  const scrolls = () => {
    scrolledAt = performance.now()
  }
  // A page that has faded in is another picture than it was, and while it had a filter it was the box its glass was placed in.
  const faded = ({ target, propertyName }: TransitionEvent) => {
    if ((propertyName !== 'opacity' && propertyName !== 'filter') || !(target instanceof Element) || target.childElementCount === 0) return
    if (![...layers.keys()].some((el) => el !== target && target.contains(el))) return
    swaps.add(target)
    lookBehind()
  }
  const again = () => {
    plan?.turned?.()
    for (const { layer } of layers.values()) layer.refresh()
    for (const lens of lenses.values()) lens.refresh()
  }
  const themes = new MutationObserver(again)
  // Something behind the glass has drawn itself (a shader, a canvas): what stands in front of it looks again.
  const drew = new Set<Element>()
  const seen = new WeakSet<Element>()
  let look = 0
  let pictureWait = PICTURE.least
  const pictured = (event: Event) => {
    // Its first picture is not waited for: the glass in front of it has shown the page without it so far.
    const first = event.target instanceof Element && !seen.has(event.target)
    if (event.target instanceof Element) {
      drew.add(event.target)
      seen.add(event.target)
    }
    if (first) {
      clearTimeout(look)
      look = 0
    }
    look ||= window.setTimeout(() => {
      look = 0
      const areas = [...drew].map((el) => el.getBoundingClientRect())
      drew.clear()
      const over = (el: HTMLElement) => {
        const r = el.getBoundingClientRect()
        return areas.some((a) => r.left < a.right && r.right > a.left && r.top < a.bottom && r.bottom > a.top)
      }
      let any = false
      for (const [el, { layer }] of layers) {
        if (!over(el)) continue
        if (plan?.looks && !plan.looks(el)) continue
        layer.refresh()
        any = true
      }
      if (!any) return
      const from = performance.now()
      requestAnimationFrame(() => requestAnimationFrame(() => {
        const late = Math.max(0, performance.now() - from - PICTURE.frames)
        pictureWait = Math.min(PICTURE.most, PICTURE.least + late * PICTURE.share)
      }))
    }, first ? 0 : pictureWait)
  }
  watcher.observe(scope, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-surface-style', 'data-animated', 'data-position', ...LOOK] })
  themes.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme', 'data-brand', 'data-radius', 'data-size', 'dir'] })
  plain.addEventListener('change', soon)
  // Styles that arrive after the script bring the real colours with them.
  if (document.readyState !== 'complete') window.addEventListener('load', again, { once: true })
  document.addEventListener('vds-picture', pictured)
  document.addEventListener('scroll', scrolls, { passive: true, capture: true })
  document.addEventListener('transitionend', faded, true)
  const plan = makePlan?.({ scope, root: MODE, part: partOf, sync, soon, engine: () => engine })
  sync()

  return () => {
    for (const timer of [look, swapping, settling]) clearTimeout(timer)
    document.removeEventListener('vds-picture', pictured)
    document.removeEventListener('scroll', scrolls, true)
    document.removeEventListener('transitionend', faded, true)
    stopped = true
    cancelAnimationFrame(frame)
    watcher.disconnect()
    themes.disconnect()
    plain.removeEventListener('change', soon)
    plan?.stop()
    window.removeEventListener('load', again)
    document.removeEventListener('visibilitychange', shown)
    clearTimeout(reviving)
    unhear?.()
    drop()
  }
}
