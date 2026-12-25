---
"@virtari-packages/tokens": patch
"@virtari-packages/react-button": patch
"@virtari-packages/react-badge": patch
"virtari-color-engine": patch
---

`--vds-color-neutral-bg` is translucent (`neutral-a4`), and the hover and pressed fills of the contrast soft Button and the neutral Badge follow, so a neutral tint no longer disappears on a layer of its own step. Layer separation is now tested: 1.10:1 between a canvas and what sits on it and 1.05:1 for fills, for the shipped tokens and for every gray and brand scale the color engine can generate. `--vds-color-bg-muted`, `--vds-color-bg-disabled` and `--vds-color-skeleton` move from step 3 to step 4 (shimmer to step 5, the dark selected segment to step 6), so tracks, tints and skeletons show on the Tonal canvas and on dark surfaces.
