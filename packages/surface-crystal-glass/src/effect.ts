// Turns crystal glass on. It is liquid glass with a plan of its own: which parts are live, which
// are drawn once and which the stylesheet makes. The renderer and the parts are liquid glass's.

import { enableLiquidGlass } from '@virtari-packages/surface-liquid-glass/effect'
import { crystalPlan } from './plan'
import type { CrystalGlassOptions } from './still'

export { useCrystalGlass } from './react'
export { crystalPlan } from './plan'
export type { CrystalGlassMode, CrystalGlassOptions } from './still'

/**
 * `root`: what to watch. Default: the whole document, overlays included. `mode`: see
 * CrystalGlassMode. The function returned turns the glass off.
 */
export function enableCrystalGlass(root?: Document | HTMLElement | null, { mode }: CrystalGlassOptions = {}): () => void {
  return enableLiquidGlass(root, { plan: crystalPlan(mode) })
}
