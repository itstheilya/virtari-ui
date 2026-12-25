---
"@virtari-packages/surface-liquid-glass": minor
"@virtari-packages/react-button": minor
"@virtari-packages/react-button-group": minor
"@virtari-packages/react-toggle": minor
"@virtari-packages/react-copy-button": minor
"@virtari-packages/react-chip": minor
"@virtari-packages/utils": minor
---

Liquid glass is drawn as real glass. `useLiquidGlass()` from `@virtari-packages/surface-liquid-glass/effect` now renders with WebGL2 instead of an SVG filter, so it works on phones and in every current browser: buttons, fields, cards, bars, menus and dialogs bend the page behind them, and the selection of Tabs, SegmentedControl and BottomNav and the knobs of Switch and Slider travel as a clear lens. Controls and cards are clear glass, not frosted; only over text, or where a strong colour would hide a label, does the glass tint itself. The renderer loads only when the mode is on. `enableLiquidGlass(root)` no longer takes options, and `LIQUID_GLASS_SELECTOR` is gone.

Buttons move better in every mode: an elastic swell, a press light that starts under the finger, a gel pull, labels and icons that change out of a soft blur, and `status="success"` with a drawn check.
