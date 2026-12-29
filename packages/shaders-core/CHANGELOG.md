# @virtari-packages/shaders-core

## 0.1.0

### Minor Changes

- 801c5c0: Add the shader pack: twelve themed backgrounds and textures with nine palettes, drawn with one shared WebGL context, and `shaders-core`, the sources, palettes and limits that the React Native pack shares.
- 267c9bb: Add 23 shaders, most of them for touch, dragging, scrolling and controls: `ripple`, `trail`, `stir`, `relief`, `cloth` and `filings` answer a finger; `portal`, `strata`, `current` and `melt` answer scrolling; `pull`, `swipe`, `level`, `edge`, `reveal` and `voice` show the state of a control; `chrome`, `caustics`, `foam`, `pins`, `nebula`, `filaments` and `dust` are new backgrounds.

  A shader now lists what it reacts to in `input`, which replaces `pointer`, and `interactive` is on by default for those shaders. A `params` function is followed at 60 frames a second, also with `motion="still"` and under reduced motion.

- d0748d6: `ripple`, `caustics`, `chrome`, `foam`, `pins` and `dots` now move on simulated water and `stir` on a simulated liquid: waves spread, cross, come back from the edge and die down, and ink is carried along and whirls. Fingers have weight in every shader that follows one. Shaders can set `sim` and read `sim(uv)`.

  The numbers of three shaders changed with their pictures: `ripple` takes `swell`, `depth` and `gloss`, `caustics` takes `scale`, `focus` and `depth`, and `stir` takes `ink` and `layers`.

- 3f3e585: Add `react-wave`: a wave of color that carries a new theme (`themeWave`), a box whose content changes or a confirmation (`playWave`), and bends what it passes. The shaders `surge` and `burst` draw it, and `createShaderLayer` draws a shader outside React.

  `ThemeSwitch` now turns first and the page follows 240 ms later, with every effect. `effect` also takes a player from another package, and `startThemeTransition` takes `lead` for controls of your own.
