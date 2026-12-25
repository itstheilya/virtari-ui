---
"@virtari-packages/tokens": minor
"@virtari-packages/utils": minor
"@virtari-packages/surface-bordered": minor
"@virtari-packages/surface-elevated": minor
"@virtari-packages/surface-glass": minor
"@virtari-packages/surface-liquid-glass": minor
"virtari": minor
---

Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

Fixed: liquid glass set on the document root left buttons and other controls solid.
