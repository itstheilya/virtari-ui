// Which Virtari parts are made of glass, and which glass each one is.
//
// Three kinds, after Liquid Glass UI (MIT, see THIRD_PARTY_NOTICES.md):
//   a control (button, field, track, bar) is clear: it bends the page at a bright rim;
//   a surface on the page (card, panel) is clear too, with a deeper rim that splits the colours;
//   what opens over the page (menu, dialog, toast) is the pane: frosted and covered enough to be
//   read over a busy page (a menu 74%, a toast 80%, a dialog 82%), inside the same bright frame.
// Small or numerous parts (rows, chips, badges, table cells, tooltips) get no glass of their own:
// they keep their translucent CSS, which sits on the glass of the surface they are in.

import type { GlassLayerOptions, GlassOptics } from './layer'
import type { StillGlass } from './still'

export type GlassPart = {
  /** Matched inside a liquid glass root. */
  selector: string
  /** Read once when the glass is made. Null: this one keeps its CSS look. */
  options: (el: HTMLElement) => GlassLayerOptions | null
  /** What it is as light glass (still.ts). Default `control`. */
  still?: (el: HTMLElement) => StillGlass
}

/** The card's own optics (GlassCard): no light of its own, no shadow from the glass: the CSS casts it. */
const CARD: GlassOptics = {
  bendMode: 'radial',
  borderColor: '#000000',
  borderAlpha: 0,
  borderWidth: 0.95,
  outlineColor: '#000000',
  outlineAlpha: 0,
  outlineWidth: 0.1,
  frostMix: 1,
  frostEdge: 1,
  saturation: 1.5,
  refraction: 1,
  bendDepth: 0.7,
  bendCurve: 12,
  dispersion: 0,
  magnify: 0,
  light: 0,
  cursorLight: false,
  shadow: 0,
  dark: { tintColor: '#282828', tint: 0.62, borderColor: '#ffffff', borderAlpha: 0.45, outlineColor: '#000000', outlineAlpha: 0.17 },
}
/** The pane (GlassDialog, and every surface GlassPopup opens): the card in a frame, a little heavier at the rim. */
const PANE: GlassOptics = {
  ...CARD,
  frame: true,
  borderWidth: 0.3,
  frostMix: 0.89,
  frostEdge: 1.15,
  dark: { tintColor: '#000000', tint: 0.6, borderColor: '#ffffff', borderAlpha: 0, outlineColor: '#000000', outlineAlpha: 0.17 },
}
/**
 * How much of the page a pane lets through. What opens small and close (a menu) covers the least,
 * a toast lies over whatever the page has there and covers more, a dialog or a sheet the most: the
 * page behind it is not what is being read. The frame and its light are the same on all three.
 */
const paneOf = (cover: number, blur: number) => (more?: GlassLayerOptions): GlassLayerOptions => ({
  surface: 'liquid',
  tint: cover,
  blur,
  swell: false,
  optics: { ...PANE, frostMix: 1, dark: { ...PANE.dark, tint: cover } },
  ...more,
})
const pane = paneOf(0.62, 12)
const notice = paneOf(0.7, 14)
const sheet = paneOf(0.74, 18)
/**
 * Clear glass, what everything on the page is made of: what is behind stays sharp, the rim bends it
 * and catches the light. Over text it takes a little more tint and blur, so its label can be read.
 */
const CLEAR = { surface: 'liquid', tint: 0.14, overText: { tint: 0.55, blur: 5 } } as const
const control = (more?: GlassLayerOptions): GlassLayerOptions => ({ ...CLEAR, swell: false, ...more })
/** A card or a panel: the same clear glass, with a rim that bends deeper and splits the colours. */
const PANEL: GlassOptics = { bendMode: 'bezel', refraction: 1.6, bendDepth: 0.22, dispersion: 0.6, light: 0.45, shadow: 0, dark: { tintColor: '#1a1822' } }
const surface = (more?: GlassLayerOptions): GlassLayerOptions => ({ ...CLEAR, tint: 0.2, overText: { tint: 0.7, blur: 7 }, optics: PANEL, swell: false, ...more })

/** Glass that other parts sit on. A surface inside one of these keeps its CSS look: one frost is enough. */
const SURFACES =
  '.vds-card, .vds-dialog-content, .vds-drawer-content, .vds-popover-content, .vds-dropdown-menu-content, .vds-select-content, .vds-combobox-content, .vds-command, .vds-date-picker-content, .vds-date-range-picker-content, .vds-time-field-picker-content, .vds-toast, .vds-sidebar, .vds-header__row, .vds-nav__submenu, .vds-nav__mega, .vds-color-picker, .vds-accordion-item, .vds-accordion[data-variant="bordered"], .vds-accordion[data-variant="contained"], .vds-checkbox-card, .vds-radio-card, .vds-file-upload-dropzone, [data-vds-liquid="on"]'
const nested = (el: HTMLElement) => !!el.parentElement?.closest(SURFACES)
const alone = (make: (el: HTMLElement) => GlassLayerOptions | null) => (el: HTMLElement) => (nested(el) ? null : make(el))

const GROUP = '.vds-button-group[data-attached]:not([data-variant="ghost"], [data-variant="link"])'
/** Buttons swell under the pointer and are pulled by it; a button in an attached group moves with the group. */
const button = (el: HTMLElement): GlassLayerOptions | null => {
  const { variant, effect, animation } = el.dataset
  if (variant === 'link' || variant === 'ghost') return null
  // An attached group is one piece of glass (below): its members lie on it.
  if (el.parentElement?.matches(GROUP)) return null
  const still = !!animation || effect === 'raised' || effect === 'candy'
  if (variant === 'solid') return { material: 'tinted', pull: !still }
  // A soft button is clear glass with more of its tint, which the CSS dyes in the button's colour (`--vds-glass-tint`).
  if (variant === 'soft') return { ...CLEAR, tint: 0.38, pull: !still }
  return { ...CLEAR, pull: !still }
}

/** One piece for the whole group: painted in the members' colour when they are solid, dyed when soft, clear otherwise. */
const group = (el: HTMLElement): GlassLayerOptions => {
  const has = (variant: string) => !!el.querySelector(`:scope > .vds-button[data-variant="${variant}"]`)
  if (has('solid')) return { material: 'tinted', swell: false, pull: false }
  return control(has('soft') ? { tint: 0.38 } : undefined)
}

/** A sheet travels its own length over a page that stays: its picture of the page has that much room, so it is taken once. */
const drawer = (el: HTMLElement): GlassLayerOptions => {
  const across = el.dataset.direction === 'left' || el.dataset.direction === 'right'
  const room = Math.min(across ? el.offsetWidth : el.offsetHeight, 720)
  return sheet({ slack: across ? { x: room, y: 0, fixedWidth: true } : { x: 0, y: room, fixedWidth: true }, except: '.vds-drawer-overlay' })
}

/** A bar pinned to the screen: the page goes by under it, and it reads this much of it from one picture. */
const PINNED = { x: 0, y: 240, fixedWidth: true }
/**
 * A square bar runs along the edges of the screen or of its frame. Glass has a rim all the way round, which would be
 * an outline there, so such a bar keeps its CSS look: frost, and its own line on the side of the page.
 */
const rounded = (el: HTMLElement) => parseFloat(getComputedStyle(el).borderEndEndRadius) > 0
const bar = (el: HTMLElement) => (rounded(el) ? surface({ slack: PINNED }) : null)

export const GLASS_PARTS: GlassPart[] = [
  // Controls.
  { selector: '.vds-button', options: button },
  { selector: GROUP, options: group },
  { selector: '.vds-toggle', options: (el) => (el.dataset.variant === 'ghost' ? null : control({ swell: true, pull: false })) },
  // Fields. One welded to an addon keeps its CSS look, as the addon does.
  { selector: '.vds-input', options: (el) => (el.closest('.vds-input-group, .vds-number-input, .vds-otp-input, .vds-color-picker') ? null : control()) },
  { selector: '.vds-textarea, .vds-select-trigger, .vds-combobox-trigger, .vds-number-input, .vds-tag-input', options: () => control() },
  // Tracks and bars.
  { selector: '.vds-tabs-list[data-variant="segmented"], .vds-segmented-radio', options: () => control(), still: () => 'bar' },
  { selector: '.vds-bottom-nav', options: (el) => (el.dataset.variant === 'floating' ? control({ floating: true, flash: 0.25, slack: el.dataset.position === 'static' ? 0 : PINNED }) : null), still: () => 'bar' },
  { selector: '.vds-header__row', options: bar, still: () => 'bar' },
  { selector: '.vds-sidebar', options: bar, still: () => 'bar' },
  // Surfaces on the page.
  { selector: '.vds-card', options: alone((el) => (el.dataset.variant === 'ghost' ? null : surface({ open: true }))), still: () => 'card' },
  { selector: '.vds-checkbox-card, .vds-radio-card, .vds-file-upload-dropzone', options: alone(() => surface({ open: true })), still: () => 'card' },
  { selector: '.vds-color-picker', options: alone((el) => (el.dataset.appearance === 'flat' ? null : surface({ open: true }))), still: () => 'card' },
  { selector: '.vds-accordion[data-variant="bordered"], .vds-accordion[data-variant="contained"]', options: alone(() => surface()), still: () => 'card' },
  // (An item grows as it opens, and pushes the ones under it: room in their pictures.)
  { selector: '.vds-accordion[data-variant="separated"] > .vds-accordion-item, .vds-accordion[data-variant="filled"] > .vds-accordion-item', options: alone(() => surface({ slack: { x: 0, y: 96, fixedWidth: true } })), still: () => 'card' },
  // A panel of the app's own, asked for by name.
  { selector: '[data-vds-liquid="on"]', options: alone(() => surface({ open: true })), still: () => 'card' },
  // What opens over the page. The dim behind a dialog is left out of its picture, as it fades in after it.
  { selector: '.vds-dialog-content', options: () => sheet({ open: true, except: '.vds-dialog-overlay' }), still: () => 'pane' },
  { selector: '.vds-drawer-content', options: drawer, still: () => 'pane' },
  { selector: '.vds-popover-content, .vds-dropdown-menu-content, .vds-select-content, .vds-combobox-content, .vds-date-picker-content, .vds-date-range-picker-content, .vds-time-field-picker-content, .vds-nav__submenu[data-mode="popover"], .vds-nav__mega', options: alone(() => pane({ open: true })), still: () => 'pane' },
  { selector: '.vds-command', options: alone(() => pane({ open: true })), still: () => 'pane' },
  { selector: '.vds-toast', options: () => notice({ slack: { x: 96, y: 240, fixedWidth: true } }), still: () => 'pane' },
]
