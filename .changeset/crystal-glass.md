---
"@virtari-packages/surface-crystal-glass": minor
"@virtari-packages/surface-liquid-glass": minor
"virtari": minor
---

Crystal glass is a surface mode with a package and an install of its own: `virtari init --surface crystal-glass`, or `virtari add surface-crystal-glass`. It is liquid glass that is light enough for a long page on a phone. What moves under the finger is drawn live, what scrolls with the page is drawn once while the page rests, and bars and menus keep the stylesheet's glass. Turn it on with `useCrystalGlass()` or `enableCrystalGlass(root)`; an app that offers both passes `mode: "liquid"` and sets `data-vds-liquid-mode`.

Liquid glass is liquid on every device and never becomes crystal by itself. Its package has no crystal code. `enableLiquidGlass(root, { plan })` lets another mode decide which parts are drawn, and when.
