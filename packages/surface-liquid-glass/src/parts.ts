// Which Virtari parts are made of glass, and which glass each one is.

import type { GlassLayerOptions } from './layer'

export type GlassPart = {
  /** Matched inside a liquid glass root. */
  selector: string
  /** Read once when the glass is made. Null: this one keeps its CSS look. */
  options: (el: HTMLElement) => GlassLayerOptions | null
}

/** Buttons swell under the pointer and are pulled by it; a button in an attached group moves with the group. */
const button = (el: HTMLElement): GlassLayerOptions | null => {
  const { variant, effect, animation } = el.dataset
  if (variant === 'link' || variant === 'ghost') return null
  const still = !!animation || effect === 'raised' || effect === 'candy' || !!el.closest('.vds-button-group[data-attached]')
  if (variant === 'solid') return { material: 'tinted', pull: !still }
  return { surface: 'hybrid', pull: !still }
}

export const GLASS_PARTS: GlassPart[] = [
  { selector: '.vds-button', options: button },
  { selector: '.vds-card', options: () => ({ surface: 'frosted', look: { adaptive: true }, swell: false }) },
]
