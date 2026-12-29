# @virtari-packages/surface-bordered

## 0.2.0

### Minor Changes

- 1c6c565: Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

  Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

  Fixed: liquid glass set on the document root left buttons and other controls solid.

### Patch Changes

- 1a14d0a: Tonal mode separates its layers again. In light the canvas is step 3 and surfaces and navigation are step 1 (new inputs `--vds-color-mode-canvas-tonal` and `--vds-color-mode-surface-tonal`), where they used to be steps 1 and 2 and read as one sheet. In dark, surfaces and navigation move from step 2 to step 3 for the same reason. Bordered mode keeps its step 1 canvas through its own input. Progress tracks, Toggle and CopyButton fills are translucent so they stay visible on the tinted canvas.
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
