# @virtari-packages/react-shaders

## 0.1.0

### Minor Changes

- 801c5c0: Add the shader pack: twelve themed backgrounds and textures with nine palettes, drawn with one shared WebGL context, and `shaders-core`, the sources, palettes and limits that the React Native pack shares.
- 267c9bb: Add 23 shaders, most of them for touch, dragging, scrolling and controls: `ripple`, `trail`, `stir`, `relief`, `cloth` and `filings` answer a finger; `portal`, `strata`, `current` and `melt` answer scrolling; `pull`, `swipe`, `level`, `edge`, `reveal` and `voice` show the state of a control; `chrome`, `caustics`, `foam`, `pins`, `nebula`, `filaments` and `dust` are new backgrounds.

  A shader now lists what it reacts to in `input`, which replaces `pointer`, and `interactive` is on by default for those shaders. A `params` function is followed at 60 frames a second, also with `motion="still"` and under reduced motion.

- d0748d6: `ripple`, `caustics`, `chrome`, `foam`, `pins` and `dots` now move on simulated water and `stir` on a simulated liquid: waves spread, cross, come back from the edge and die down, and ink is carried along and whirls. Fingers have weight in every shader that follows one. Shaders can set `sim` and read `sim(uv)`.

  The numbers of three shaders changed with their pictures: `ripple` takes `swell`, `depth` and `gloss`, `caustics` takes `scale`, `focus` and `depth`, and `stir` takes `ink` and `layers`.

- 3f3e585: Add `react-wave`: a wave of color that carries a new theme (`themeWave`), a box whose content changes or a confirmation (`playWave`), and bends what it passes. The shaders `surge` and `burst` draw it, and `createShaderLayer` draws a shader outside React.

  `ThemeSwitch` now turns first and the page follows 240 ms later, with every effect. `effect` also takes a player from another package, and `startThemeTransition` takes `lead` for controls of your own.

### Patch Changes

- 32111ef: Liquid glass is clear on every part: overlays let more of the page through, `data-vds-liquid="on"` turns a panel of your own into glass, a change of `data-radius` or `data-size` redraws it at once, and it comes back after the browser drops its graphics. A button that scrolls under a pinned bar no longer melts into the bar's buttons, and soft buttons keep a readable label over any color.
- a518da6: Glass over a shader has the right colors from its first frame. It used to take its picture of the page while the shader was still fading in, so it opened dark, and over a still shader it stayed too dark. The plain gradient that stands in for a shader while it loads is in that picture now as well.

  Glass looks again when the page behind it is given other content: a new route, a list, a skeleton that leaves. It kept the old content in it until it was scrolled or hovered. The glass of an input also stays on the input when a page comes in through a filter.

- Updated dependencies [c2f01f0]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [74ba436]
- Updated dependencies [801c5c0]
- Updated dependencies [267c9bb]
- Updated dependencies [f2badbc]
- Updated dependencies [aa2600f]
- Updated dependencies [8889fc6]
- Updated dependencies [e6aa726]
- Updated dependencies [1c6c565]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [8b9ba15]
- Updated dependencies [d0748d6]
- Updated dependencies [3f3e585]
  - @virtari-packages/utils@0.5.0
  - @virtari-packages/shaders-core@0.1.0
