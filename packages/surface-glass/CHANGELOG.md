# @virtari-packages/surface-glass

## 0.2.0

### Minor Changes

- 1c6c565: Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

  Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

  Fixed: liquid glass set on the document root left buttons and other controls solid.

### Patch Changes

- 1f47331: A header, a sidebar and a bottom bar that run along the edges of the screen no longer have a line of light all the way round. They are frosted glass with their own soft line on the side of the page. Bars that float, with round corners, keep their rim.
- Updated dependencies [4ec22f1]
- Updated dependencies [c2f01f0]
- Updated dependencies [aeb16a1]
- Updated dependencies [d6baaae]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [2030b9d]
- Updated dependencies [5914a38]
- Updated dependencies [84b707a]
- Updated dependencies [f2badbc]
- Updated dependencies [476658e]
- Updated dependencies [aa2600f]
- Updated dependencies [809f4b4]
- Updated dependencies [0c1908a]
- Updated dependencies [e6aa726]
- Updated dependencies [9de190c]
- Updated dependencies [1c6c565]
- Updated dependencies [16a1ed7]
- Updated dependencies [26c4dc7]
- Updated dependencies [e617764]
- Updated dependencies [800f0f5]
- Updated dependencies [8b9ba15]
- Updated dependencies [1a14d0a]
- Updated dependencies [655bc97]
- Updated dependencies [d7df0c9]
- Updated dependencies [9b5353a]
  - @virtari-packages/tokens@0.7.0
