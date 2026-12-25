# @virtari-packages/surface-liquid-glass

## 0.2.0

### Minor Changes

- 32111ef: Liquid glass is clear on every part: overlays let more of the page through, `data-vds-liquid="on"` turns a panel of your own into glass, a change of `data-radius` or `data-size` redraws it at once, and it comes back after the browser drops its graphics. A button that scrolls under a pinned bar no longer melts into the bar's buttons, and soft buttons keep a readable label over any color.
- 4a0b9d8: Crystal glass is a surface mode with a package and an install of its own: `virtari init --surface crystal-glass`, or `virtari add surface-crystal-glass`. It is liquid glass that is light enough for a long page on a phone. What moves under the finger is drawn live, what scrolls with the page is drawn once while the page rests, and bars and menus keep the stylesheet's glass. Turn it on with `useCrystalGlass()` or `enableCrystalGlass(root)`; an app that offers both passes `mode: "liquid"` and sets `data-vds-liquid-mode`.

  Liquid glass is liquid on every device and never becomes crystal by itself. Its package has no crystal code. `enableLiquidGlass(root, { plan })` lets another mode decide which parts are drawn, and when.

- 8889fc6: Liquid glass is drawn as real glass. `useLiquidGlass()` from `@virtari-packages/surface-liquid-glass/effect` now renders with WebGL2 instead of an SVG filter, so it works on phones and in every current browser: buttons, fields, cards, bars, menus and dialogs bend the page behind them, and the selection of Tabs, SegmentedControl and BottomNav and the knobs of Switch and Slider travel as a clear lens. Controls and cards are clear glass, not frosted; only over text, or where a strong colour would hide a label, does the glass tint itself. The renderer loads only when the mode is on. `enableLiquidGlass(root)` no longer takes options, and `LIQUID_GLASS_SELECTOR` is gone.

  Buttons move better in every mode: an elastic swell, a press light that starts under the finger, a gel pull, labels and icons that change out of a soft blur, and `status="success"` with a drawn check.

- 353e113: A selected part on glass can be told from its neighbors at a glance. On a track (SegmentedControl, Tabs, SegmentedRadio, BottomNav) it is a raised, nearly opaque pill lighter than the track, where it was a faint darker shade; Toggle, PillRadio, PillCheckbox, the current Nav link and the current page are filled with the accent; checked cards carry an accent wash. The values are `--vds-glass-selected`, `--vds-glass-selected-shadow` and `--vds-glass-selected-ink`. The glass of a SegmentedRadio is drawn in its place again, not in the corner of the page.
- 1c6c565: Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

  Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

  Fixed: liquid glass set on the document root left buttons and other controls solid.

### Patch Changes

- 1f47331: A header, a sidebar and a bottom bar that run along the edges of the screen no longer have a line of light all the way round. They are frosted glass with their own soft line on the side of the page. Bars that float, with round corners, keep their rim.
- c2f01f0: Animation can be turned off with `data-motion="none"`.

  - Put it on `<html>` for the whole page, or on any element for what is inside it. `data-motion="full"` inside turns it on again. The system's reduced motion setting always wins. Without the attribute nothing changes.
  - States change at once and closing parts still unmount. Spinner, unknown Progress, Skeleton and a loading Toast keep a slow change of opacity. Carousel autoplay, the ScrollArea marquee and BottomNav auto-hide stop.
  - `@virtari-packages/utils`: `prefersReducedMotion(el?)` now also reads the nearest `data-motion`; new `useReducedMotion(ref?)`, `setMotion(value, el?)` and `watchMotion(listener)`. `createTravel` takes the element that holds the selection as a third argument.
  - Liquid glass keeps its springs, pull and cursor light still inside `data-motion="none"`.
  - See "Turning animation off" in `docs/motion.md` for a line that keeps the choice in `localStorage`.

- a518da6: Glass over a shader has the right colors from its first frame. It used to take its picture of the page while the shader was still fading in, so it opened dark, and over a still shader it stayed too dark. The plain gradient that stands in for a shader while it loads is in that picture now as well.

  Glass looks again when the page behind it is given other content: a new route, a list, a skeleton that leaves. It kept the old content in it until it was scrolled or hovered. The glass of an input also stays on the input when a page comes in through a filter.

- b556e22: Liquid glass keeps the size of its panel when an application zooms that panel's children.
- 0a5ab1c: A label stays readable while the liquid lens moves under it. Labels follow a change of light and dark at once, a white label waits for its fill instead of standing on clear glass, the light a lens lands with no longer washes the label out, and the number in Pagination changes color when the highlight reaches it.
- f97c879: Scrolling a page of liquid glass costs much less, on phones above all. Glass no longer takes a fixed or sticky bar in front of it for something behind it, so a card that scrolls past a bar is drawn once instead of a dozen times and keeps its clear look. Glass on its way off the screen no longer thins out as it goes, a large card is not drawn again for a picture of the page that shows nothing new, and its flat middle takes a shorter way through the shader.
- e5b38f0: Liquid glass does less while the page scrolls. Glass that goes by with the page no longer paints its background again on every frame, and an inline transform or a finished animation behind it no longer makes it take a new picture on every frame unless that part really moves. The look is the same.
- f6f2864: Liquid glass costs less. Glass away from the cursor is drawn again only when its light has visibly turned, a large card redraws its rim alone when nothing but the light has changed, and the middle of a card no longer reads its surroundings. Glass over a moving picture follows it less often on a device that falls behind. The look is the same.
- 282c6d1: The track of a Switch, Slider and Progress is a plain color in every surface style, liquid glass too; it was see-through there. A Switch is slightly longer (50 by 24 px, before 44) and its thumb is a wide white pill. Held in liquid glass, the thumb becomes a clear lens that shows the whole track a little smaller, with the page around it.
- 809f4b4: The thick violet outline and its glow are gone from everything someone types in.

  - A focused text field turns its own 1px edge to ink, in the gray of the page. The brand color stays in the caret. New roles: `--vds-field-focus-border`, `--vds-field-focus-border-error` and `--vds-field-focus-shadow`. `--vds-color-border-input-focus` is now `neutral-11`; it was `primary-9`.
  - `Editor` and `CodeEditor` draw no frame while they are edited, because the caret marks the place. Forced colors still outline them.
  - Buttons, tabs, cards, checkboxes and select triggers keep one clean 2px ring for the keyboard, without the glow around it. An open select shows the same edge as a focused field.
  - The active part of a date or time field is tinted like selected text instead of filled with the primary color.
  - Removed: `--select-trigger-focus-alpha`, `--combobox-trigger-focus-alpha`, `--date-field-focus-alpha` and their `-soft-alpha` partners. Use the `-focus-border-color` tokens; date fields also have `--date-field-focus-shadow`.

- 8b9ba15: Ship THIRD_PARTY_NOTICES.md, with the full license of Tabler Icons and the other projects these packages include or adapt.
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
