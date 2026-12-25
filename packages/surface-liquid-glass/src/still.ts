// Crystal glass: liquid glass for a page that has to scroll under a finger. What moves with the
// finger (the selection of tabs and bars, the knob of a switch or slider) is a live lens as ever.
// What goes by with the page is drawn as real glass once, while the page rests, and left alone.
// What the page passes under (a bar, a menu) is the stylesheet's, over the browser's own blur.
// Here is which part is which, and who gets it; effect.ts draws, index.css has the look.

import type { GlassLayerOptions } from './layer'

/**
 *   `liquid`: every part is drawn live.
 *   `crystal`: only what moves under the finger is. The rest is real glass that holds still.
 *   `auto`: crystal on touch screens and small machines, liquid elsewhere.
 */
export type LiquidGlassMode = 'auto' | 'liquid' | 'crystal'

export type LiquidGlassOptions = {
  /** Default `auto`. `data-vds-liquid-mode` on the element with `data-surface-style`, or above it, goes first. */
  mode?: LiquidGlassMode
}

/** What light glass is made as. `bar` and `pane` blur the page behind them, for they stay while it moves; a bar that scrolls along is a control. */
export type StillGlass = 'control' | 'tinted' | 'card' | 'bar' | 'pane'

/** A touch screen first of all: there the page scrolls under a finger, on a graphics chip that shares its memory. */
export const TOUCH = '(hover: none) and (pointer: coarse)'
/** A machine this small gets crystal glass with a mouse as well: cores, and memory in GB. */
const SMALL = { cores: 2, memory: 2 }

const isMode = (value: unknown): value is LiquidGlassMode => value === 'auto' || value === 'liquid' || value === 'crystal'

export function resolveMode(root: Element, fallback: LiquidGlassMode = 'auto'): 'liquid' | 'crystal' {
  const said = root.closest<HTMLElement>('[data-vds-liquid-mode]')?.dataset.vdsLiquidMode
  const mode = isMode(said) ? said : fallback
  if (mode !== 'auto') return mode
  const { hardwareConcurrency: cores, deviceMemory: memory } = navigator as Navigator & { deviceMemory?: number }
  const small = (cores && cores <= SMALL.cores) || (memory && memory <= SMALL.memory)
  return small || window.matchMedia(TOUCH).matches ? 'crystal' : 'liquid'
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
  // Once its glass is drawn, the layer reads the tone.
  if (el.dataset.vdsGlass !== undefined) return
  const tone = toneOf(el)
  // Painted glass has the label its own colour calls for.
  if (still === 'tinted') delete el.dataset.vdsGlassTone
  else if (el.dataset.vdsGlassTone !== tone) el.dataset.vdsGlassTone = tone
}

export function unmarkStill(el: HTMLElement) {
  delete el.dataset.vdsGlassStill
  delete el.dataset.vdsGlassTone
}
