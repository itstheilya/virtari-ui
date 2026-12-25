import { useEffect } from 'react'
import { enableLiquidGlass, type LiquidGlassOptions } from './effect'

/** Turns liquid glass on for the page while the component is mounted. Put it once, near the root of the app. */
export function useLiquidGlass(options: LiquidGlassOptions = {}) {
  const { root } = options
  useEffect(() => enableLiquidGlass({ root }), [root])
}
