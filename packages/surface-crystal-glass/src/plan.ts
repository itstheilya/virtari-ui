// When crystal glass is drawn. Light glass that scrolls with the page has the same page behind it
// for as long as it is there. So it is drawn as real glass, once, before it comes into view: one
// part at a time, while no finger is down and nothing scrolls. Until then, and where that never
// comes, the stylesheet's look is there.

import type { GlassPlan } from '@virtari-packages/surface-liquid-glass/effect'
import { TOUCH, kindOf, markStill, resolveMode, unmarkStill, type CrystalGlassMode } from './still'

/** Light glass of these kinds goes by with the page: it is drawn once. A bar or a pane has the page moving behind it. */
const DRAWN_ONCE = new Set<string | undefined>(['control', 'tinted', 'card'])
/** How far ahead of the screen it is drawn. */
const AHEAD = '70% 0px'
/** Glass is drawn once the page has been left alone for `after` ms, and one part `between` ms after another. Over a shader it looks again after `second` ms, one part at a time (`apart`). */
const CALM = { after: 480, between: 50, second: 900, apart: 60 }

/** On a liquid glass root whose glass is crystal. */
const CRYSTAL = 'data-vds-glass-crystal'
const TOUCHES = ['pointerdown', 'pointerup', 'pointercancel'] as const

/** Crystal glass, as a plan for `enableLiquidGlass`. */
export const crystalPlan = (mode?: CrystalGlassMode): GlassPlan => ({ scope, root, part, sync, soon, engine }) => {
  /** Parts that are light glass, and the roots whose glass is crystal. */
  const stills = new Set<HTMLElement>()
  const crystals = new Set<HTMLElement>()
  /** Light glass that has been drawn as real glass and when (ms, 0 once it is done with), and what still waits for a calm moment. */
  const drawn = new Map<HTMLElement, number>()
  const waiting = new Set<HTMLElement>()
  const touch = window.matchMedia(TOUCH)
  let drawing = 0
  let calming = 0
  let rehearsal = 0
  let moved = 0
  let looked = 0
  let finger = false
  let stopped = false

  const light = (el: HTMLElement) => crystals.has(el.closest<HTMLElement>('[data-surface-style]')!)
  const rehearse = (tries = 40) => {
    rehearsal = window.setTimeout(() => {
      if (!engine()?.rehearseGlass() && tries) rehearse(tries - 1)
    }, 250)
  }
  /** Marks every liquid glass root that is crystal: the stylesheet takes the blur off what scrolls there. */
  const setCrystals = (on: boolean) => {
    const outer = scope.closest<HTMLElement>(root)
    const roots = on ? [...(outer ? [outer] : []), ...scope.querySelectorAll<HTMLElement>(root)].filter((el) => resolveMode(el, mode) === 'crystal') : []
    const keep = new Set(roots)
    for (const el of crystals) {
      if (keep.has(el)) continue
      el.removeAttribute(CRYSTAL)
      crystals.delete(el)
    }
    for (const el of roots) {
      crystals.add(el)
      if (!el.hasAttribute(CRYSTAL)) el.setAttribute(CRYSTAL, '')
    }
  }
  const setStills = (parts: HTMLElement[]) => {
    const keep = new Set<HTMLElement>()
    for (const el of parts) {
      const options = part(el)?.options(el)
      if (!options) continue
      keep.add(el)
      stills.add(el)
      markStill(el, kindOf(el), options)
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
      if (!waiting.size || !engine()) return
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
  /** Tells the renderer that the page is on the move, and when it has come to rest. */
  const stir = () => {
    moved = performance.now()
    if (!drawn.size) return
    engine()?.hushGlass(true)
    calming ||= window.setTimeout(function calm() {
      const left = finger ? CALM.after : CALM.after - (performance.now() - moved)
      if (left > 0) calming = window.setTimeout(calm, left)
      else {
        calming = 0
        engine()?.hushGlass(false)
      }
    }, CALM.after)
  }
  const onFinger = (event: PointerEvent) => {
    finger = event.type === 'pointerdown'
    stir()
  }

  // The mode may be said on any root, or above what is watched, on the document's root.
  const watcher = new MutationObserver(soon)
  const modes = { attributes: true, attributeFilter: ['data-vds-liquid-mode'] }
  watcher.observe(scope, { ...modes, subtree: true })
  if (scope !== document.documentElement) watcher.observe(document.documentElement, modes)
  touch.addEventListener('change', soon)
  document.addEventListener('scroll', stir, { passive: true, capture: true })
  for (const name of TOUCHES) window.addEventListener(name, onFinger, true)

  return {
    choose: (parts, on) => {
      setCrystals(on)
      setStills(crystals.size ? parts.filter(light) : [])
      for (const el of drawn.keys()) if (!stills.has(el)) drawn.delete(el)
      return crystals.size ? parts.filter((el) => !light(el) || drawn.has(el)) : parts
    },
    mark: (parts) => {
      if (crystals.size) setStills(parts.filter(light))
    },
    options: (el) => (drawn.has(el) ? { ahead: AHEAD } : undefined),
    // Drawn once: it looks a second time, for a shader may have had nothing to show at first.
    // What drifts behind it after that is not worth a frame of the page.
    looks: (el) => {
      const born = drawn.get(el)
      if (born === undefined) return true
      const now = performance.now()
      if (!born || finger || now - looked < CALM.apart || now - moved < CALM.after || now - born < CALM.second) return false
      drawn.set(el, 0)
      looked = now
      return true
    },
    ready: () => {
      if (waiting.size) drawNext()
      // Nothing is drawn before a finger moves a lens: the first draw is not left to that moment.
      if (crystals.size) rehearse()
    },
    turned: () => {
      if (stills.size) soon()
    },
    stop: () => {
      stopped = true
      for (const timer of [drawing, calming, rehearsal]) clearTimeout(timer)
      near.disconnect()
      watcher.disconnect()
      engine()?.hushGlass(false)
      touch.removeEventListener('change', soon)
      document.removeEventListener('scroll', stir, true)
      for (const name of TOUCHES) window.removeEventListener(name, onFinger, true)
      setStills([])
      setCrystals(false)
    },
  }
}
