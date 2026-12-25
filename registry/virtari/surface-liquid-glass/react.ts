import { useEffect } from 'react'
import { enableLiquidGlass } from './effect'
import type { LiquidGlassOptions } from './still'

/**
 * Draws liquid glass for the whole document while the component is mounted. Use it once, near the root of the app.
 * `mode`: `auto` (the default) draws every part live on a computer and only the moving ones on a phone.
 */
export function useLiquidGlass({ mode = 'auto' }: LiquidGlassOptions = {}) {
  useEffect(() => enableLiquidGlass(null, { mode }), [mode])
}
