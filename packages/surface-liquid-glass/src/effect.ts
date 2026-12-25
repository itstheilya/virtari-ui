// Draws liquid glass on every Virtari part inside `[data-surface-style="liquid-glass"]`.
//
// One call watches the page: parts that come, go or change their look get, lose or change their
// glass, and so does everything when the mode is switched on or off. Components know nothing of
// it. The renderer (WebGL2) is fetched the first time the mode is on, so an app that never turns
// it on never loads it. Until it is there, and wherever it cannot run, the CSS look stays.

import type { GlassLayer } from './layer'
import { GLASS_PARTS, type GlassPart } from './parts'

export type LiquidGlassOptions = {
  /** What to watch. Default: the whole document, overlays included. */
  root?: HTMLElement | null
}

const MODE = '[data-surface-style="liquid-glass"]'
const SELECTOR = GLASS_PARTS.map((part) => part.selector).join(',')
/** A part's look is read when its glass is made: a change of these makes it anew. */
const LOOK = ['data-variant', 'data-effect', 'data-animation', 'data-surface', 'data-vds-liquid']

/** The system asks for solid surfaces: no glass is drawn, and the CSS falls back by itself. */
const PLAIN = '(prefers-reduced-transparency: reduce), (prefers-contrast: more), (forced-colors: active)'

const isGlass = (el: Element) => el.closest('[data-surface-style]')?.matches(MODE) === true && !el.closest('[data-vds-liquid="off"]')

export function enableLiquidGlass({ root }: LiquidGlassOptions = {}): () => void {
  if (typeof window === 'undefined') return () => {}
  const scope = root ?? document.documentElement
  const plain = window.matchMedia(PLAIN)
  const layers = new Map<HTMLElement, { layer: GlassLayer; look: string }>()
  let create: typeof import('./layer').createGlassLayer | null = null
  let loading = false
  let stopped = false
  let frame = 0

  const lookOf = (el: HTMLElement) => LOOK.map((name) => el.getAttribute(name)).join('|')
  const partOf = (el: HTMLElement): GlassPart | undefined => GLASS_PARTS.find((part) => el.matches(part.selector))

  const sync = () => {
    frame = 0
    if (stopped) return
    const on = !plain.matches && (scope.closest(MODE) || scope.matches(MODE) || scope.querySelector(MODE))
    const wanted = on ? [...scope.querySelectorAll<HTMLElement>(SELECTOR)].filter(isGlass) : []
    if (wanted.length && !create) {
      if (loading) return
      loading = true
      void import('./layer').then((module) => {
        create = module.createGlassLayer
        sync()
      })
      return
    }
    const keep = new Set(wanted)
    for (const [el, { layer, look }] of layers) {
      if (keep.has(el) && look === lookOf(el)) continue
      layer.destroy()
      layers.delete(el)
    }
    for (const el of wanted) {
      const had = layers.get(el)
      if (had) {
        // React may have written the part's content anew, and the canvas with it.
        if (had.layer.canvas.parentElement !== el) el.append(had.layer.canvas)
        continue
      }
      const options = partOf(el)?.options(el)
      const layer = options && create?.(el, options)
      if (layer) layers.set(el, { layer, look: lookOf(el) })
    }
  }
  const soon = () => {
    frame ||= requestAnimationFrame(sync)
  }
  const isOurs = (node: Node) => node instanceof HTMLCanvasElement && node.hasAttribute('data-vds-glass-canvas')
  const watcher = new MutationObserver((records) => {
    for (const record of records) {
      if (record.type === 'childList' && ![...record.addedNodes, ...record.removedNodes].some((n) => n instanceof Element && (!isOurs(n) || record.removedNodes.length))) continue
      return soon()
    }
  })
  const themes = new MutationObserver(() => {
    for (const { layer } of layers.values()) layer.refresh()
  })
  watcher.observe(scope, { childList: true, subtree: true, attributes: true, attributeFilter: ['data-surface-style', ...LOOK] })
  themes.observe(document.documentElement, { attributes: true, subtree: true, attributeFilter: ['data-theme'] })
  plain.addEventListener('change', soon)
  sync()

  return () => {
    stopped = true
    cancelAnimationFrame(frame)
    watcher.disconnect()
    themes.disconnect()
    plain.removeEventListener('change', soon)
    for (const { layer } of layers.values()) layer.destroy()
    layers.clear()
  }
}
