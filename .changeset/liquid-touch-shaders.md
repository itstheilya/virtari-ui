---
"@virtari-packages/react-shaders": minor
"@virtari-packages/shaders-core": minor
---

Add 23 shaders, most of them for touch, dragging, scrolling and controls: `ripple`, `trail`, `stir`, `relief`, `cloth` and `filings` answer a finger; `portal`, `strata`, `current` and `melt` answer scrolling; `pull`, `swipe`, `level`, `edge`, `reveal` and `voice` show the state of a control; `chrome`, `caustics`, `foam`, `pins`, `nebula`, `filaments` and `dust` are new backgrounds.

A shader now lists what it reacts to in `input`, which replaces `pointer`, and `interactive` is on by default for those shaders. A `params` function is followed at 60 frames a second, also with `motion="still"` and under reduced motion.
