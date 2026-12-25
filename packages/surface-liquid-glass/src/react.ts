import { useEffect } from 'react'
import { enableLiquidGlass, type LiquidGlassOptions } from './effect'

/** Draws liquid glass for the whole document while the component is mounted. Use it once, near the root of the app. */
export function useLiquidGlass({ plan }: LiquidGlassOptions = {}) {
  useEffect(() => enableLiquidGlass(null, { plan }), [plan])
}
