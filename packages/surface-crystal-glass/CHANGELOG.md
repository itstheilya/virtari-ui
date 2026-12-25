# @virtari-packages/surface-crystal-glass

## 0.2.0

### Minor Changes

- 4a0b9d8: Crystal glass is a surface mode with a package and an install of its own: `virtari init --surface crystal-glass`, or `virtari add surface-crystal-glass`. It is liquid glass that is light enough for a long page on a phone. What moves under the finger is drawn live, what scrolls with the page is drawn once while the page rests, and bars and menus keep the stylesheet's glass. Turn it on with `useCrystalGlass()` or `enableCrystalGlass(root)`; an app that offers both passes `mode: "liquid"` and sets `data-vds-liquid-mode`.

  Liquid glass is liquid on every device and never becomes crystal by itself. Its package has no crystal code. `enableLiquidGlass(root, { plan })` lets another mode decide which parts are drawn, and when.

- 353e113: A selected part on glass can be told from its neighbors at a glance. On a track (SegmentedControl, Tabs, SegmentedRadio, BottomNav) it is a raised, nearly opaque pill lighter than the track, where it was a faint darker shade; Toggle, PillRadio, PillCheckbox, the current Nav link and the current page are filled with the accent; checked cards carry an accent wash. The values are `--vds-glass-selected`, `--vds-glass-selected-shadow` and `--vds-glass-selected-ink`. The glass of a SegmentedRadio is drawn in its place again, not in the corner of the page.

### Patch Changes

- Updated dependencies [1f47331]
- Updated dependencies [4ec22f1]
- Updated dependencies [c2f01f0]
- Updated dependencies [32111ef]
- Updated dependencies [aeb16a1]
- Updated dependencies [4a0b9d8]
- Updated dependencies [d6baaae]
- Updated dependencies [a518da6]
- Updated dependencies [b556e22]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [0a5ab1c]
- Updated dependencies [2030b9d]
- Updated dependencies [5914a38]
- Updated dependencies [f97c879]
- Updated dependencies [e5b38f0]
- Updated dependencies [f6f2864]
- Updated dependencies [84b707a]
- Updated dependencies [f2badbc]
- Updated dependencies [476658e]
- Updated dependencies [282c6d1]
- Updated dependencies [aa2600f]
- Updated dependencies [809f4b4]
- Updated dependencies [8889fc6]
- Updated dependencies [0c1908a]
- Updated dependencies [e6aa726]
- Updated dependencies [9de190c]
- Updated dependencies [353e113]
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
  - @virtari-packages/surface-liquid-glass@0.2.0
  - @virtari-packages/tokens@0.7.0
