---
"@virtari-packages/react-shaders": minor
"@virtari-packages/shaders-core": minor
---

`ripple`, `caustics`, `chrome`, `foam`, `pins` and `dots` now move on simulated water and `stir` on a simulated liquid: waves spread, cross, come back from the edge and die down, and ink is carried along and whirls. Fingers have weight in every shader that follows one. Shaders can set `sim` and read `sim(uv)`.

The numbers of three shaders changed with their pictures: `ripple` takes `swell`, `depth` and `gloss`, `caustics` takes `scale`, `focus` and `depth`, and `stir` takes `ink` and `layers`.
