---
"@virtari-packages/surface-liquid-glass": minor
---

Liquid glass has a hybrid for phones. Only what moves under the finger is drawn live: the selection of tabs and bars, and the knob of a switch or slider. Every other part is light glass, drawn once by the stylesheet with the same tint, rim and shine, so nothing is drawn while the page scrolls. `useLiquidGlass({ mode })` and `enableLiquidGlass(root, { mode })` take `auto`, `full` or `hybrid`, and `data-vds-liquid-mode` on the page goes first. The default, `auto`, is the hybrid on touch screens and small machines and full elsewhere.
