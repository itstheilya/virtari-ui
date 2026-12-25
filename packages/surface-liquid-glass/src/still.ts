// The light glass of the hybrid: a part is marked, and the stylesheet draws it (index.css, "Light
// glass"). It has the tint, the rim and the shine of the drawn glass and costs nothing while the
// page scrolls. What travels between tabs or under a finger is still the real lens.

import type { GlassLayerOptions } from './layer'

/**
 * How much of the glass is drawn live.
 *   `full`: every part.
 *   `hybrid`: only what moves under the finger (the selection of tabs and bars, the knob of a
 *   switch or slider). Everything else is light glass, drawn once by the stylesheet.
 *   `auto`: hybrid on touch screens and small machines, full elsewhere.
 */
export type LiquidGlassMode = 'auto' | 'full' | 'hybrid'

export type LiquidGlassOptions = {
  /** Default `auto`. `data-vds-liquid-mode` on the element with `data-surface-style`, or above it, goes first. */
  mode?: LiquidGlassMode
}

/** What light glass is made as. `bar` and `pane` blur the page behind them, for they stay while it moves; a bar that scrolls along is a control. */
export type StillGlass = 'control' | 'tinted' | 'card' | 'bar' | 'pane'

/** A touch screen first of all: there the page scrolls under a finger, on a graphics chip that shares its memory. */
export const TOUCH = '(hover: none) and (pointer: coarse)'
/** A machine this small draws the hybrid with a mouse as well: cores, and memory in GB. */
const SMALL = { cores: 2, memory: 2 }

const isMode = (value: unknown): value is LiquidGlassMode => value === 'auto' || value === 'full' || value === 'hybrid'

export function resolveMode(root: Element, fallback: LiquidGlassMode = 'auto'): 'full' | 'hybrid' {
  const said = root.closest<HTMLElement>('[data-vds-liquid-mode]')?.dataset.vdsLiquidMode
  const mode = isMode(said) ? said : fallback
  if (mode !== 'auto') return mode
  const { hardwareConcurrency: cores, deviceMemory: memory } = navigator as Navigator & { deviceMemory?: number }
  const small = (cores && cores <= SMALL.cores) || (memory && memory <= SMALL.memory)
  return small || window.matchMedia(TOUCH).matches ? 'hybrid' : 'full'
}

const toneOf = (el: Element) => (el.closest<HTMLElement>('[data-theme]')?.dataset.theme?.startsWith('dark') ? 'dark' : 'light')

/** The page scrolls under this part: something from it up to the page is taken out of the flow. */
function floats(el: HTMLElement) {
  for (let node: HTMLElement | null = el; node && node !== document.body; node = node.parentElement) {
    const { position } = getComputedStyle(node)
    if (position === 'fixed' || position === 'sticky' || position === 'absolute') return true
  }
  return false
}

/** Marks a part as light glass, or as light glass of another kind or tone. */
export function markStill(el: HTMLElement, kind: StillGlass, options: GlassLayerOptions) {
  const had = el.dataset.vdsGlassStill as StillGlass | undefined
  let still: StillGlass = options.material === 'tinted' ? 'tinted' : kind
  if (kind === 'bar' && had !== 'bar' && had !== 'control') still = floats(el) ? 'bar' : 'control'
  else if (kind === 'bar') still = had!
  if (had !== still) el.dataset.vdsGlassStill = still
  const tone = toneOf(el)
  // Painted glass has the label its own colour calls for.
  if (still === 'tinted') delete el.dataset.vdsGlassTone
  else if (el.dataset.vdsGlassTone !== tone) el.dataset.vdsGlassTone = tone
}

export function unmarkStill(el: HTMLElement) {
  delete el.dataset.vdsGlassStill
  delete el.dataset.vdsGlassTone
}
