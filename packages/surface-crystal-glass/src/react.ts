import { useEffect } from 'react'
import { enableCrystalGlass } from './effect'
import type { CrystalGlassOptions } from './still'

/**
 * Draws crystal glass for the whole document while the component is mounted. Use it once, near the root of the app.
 * An app that offers liquid glass as well passes `mode: 'liquid'` and says `crystal` with `data-vds-liquid-mode`.
 */
export function useCrystalGlass({ mode }: CrystalGlassOptions = {}) {
  useEffect(() => enableCrystalGlass(null, { mode }), [mode])
}
