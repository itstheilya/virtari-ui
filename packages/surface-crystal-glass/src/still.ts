// Crystal glass: liquid glass for a page that has to scroll under a finger. What moves with the
// finger (the selection of tabs and bars, the knob of a switch or slider) is a live lens as ever.
// What goes by with the page is drawn as real glass once, while the page rests, and left alone.
// What the page passes under (a bar, a menu) is the stylesheet's, over the browser's own blur.
// Here is which part is which, and who gets it; plan.ts says when, index.css has the look.

import type { GlassLayerOptions } from '@virtari-packages/surface-liquid-glass/effect'

/**
 *   `crystal`: only what moves under the finger is drawn live. The rest is real glass that holds still.
 *   `liquid`: liquid glass, every part live. For an app that offers both.
 *   `auto`: crystal on touch screens and small machines, liquid elsewhere.
 */
export type CrystalGlassMode = 'crystal' | 'liquid' | 'auto'

export type CrystalGlassOptions = {
  /** Default `crystal`. `data-vds-liquid-mode` on the element with `data-surface-style`, or above it, goes first. */
  mode?: CrystalGlassMode
}

/** What light glass is made as. `bar` and `pane` blur the page behind them, for they stay while it moves; a bar that scrolls along is a control. */
export type StillGlass = 'control' | 'tinted' | 'card' | 'bar' | 'pane'

/** A touch screen first of all: there the page scrolls under a finger, on a graphics chip that shares its memory. */
export const TOUCH = '(hover: none) and (pointer: coarse)'
/** A machine this small gets crystal glass with a mouse as well: cores, and memory in GB. */
const SMALL = { cores: 2, memory: 2 }

const isMode = (value: unknown): value is CrystalGlassMode => value === 'auto' || value === 'liquid' || value === 'crystal'

export function resolveMode(root: Element, fallback: CrystalGlassMode = 'crystal'): 'liquid' | 'crystal' {
  const said = root.closest<HTMLElement>('[data-vds-liquid-mode]')?.dataset.vdsLiquidMode
  const mode = isMode(said) ? said : fallback
  if (mode !== 'auto') return mode
  const { hardwareConcurrency: cores, deviceMemory: memory } = navigator as Navigator & { deviceMemory?: number }
  const small = (cores && cores <= SMALL.cores) || (memory && memory <= SMALL.memory)
  return small || window.matchMedia(TOUCH).matches ? 'crystal' : 'liquid'
}

/** What a part is as light glass. Everything not named here is a control. */
const KINDS: [StillGlass, string][] = [
  ['bar', '.vds-tabs-list, .vds-segmented-radio, .vds-bottom-nav, .vds-header__row, .vds-sidebar'],
  ['card', '.vds-card, .vds-checkbox-card, .vds-radio-card, .vds-file-upload-dropzone, .vds-color-picker, .vds-accordion, .vds-accordion-item, [data-vds-liquid="on"]'],
  ['pane', '.vds-dialog-content, .vds-drawer-content, .vds-popover-content, .vds-dropdown-menu-content, .vds-select-content, .vds-combobox-content, .vds-date-picker-content, .vds-date-range-picker-content, .vds-time-field-picker-content, .vds-nav__submenu, .vds-nav__mega, .vds-command, .vds-toast'],
]
export const kindOf = (el: Element): StillGlass => KINDS.find(([, selector]) => el.matches(selector))?.[0] ?? 'control'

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
