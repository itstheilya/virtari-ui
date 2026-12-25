# @virtari-packages/react-button-group

## 5.0.0

### Minor Changes

- 8889fc6: Liquid glass is drawn as real glass. `useLiquidGlass()` from `@virtari-packages/surface-liquid-glass/effect` now renders with WebGL2 instead of an SVG filter, so it works on phones and in every current browser: buttons, fields, cards, bars, menus and dialogs bend the page behind them, and the selection of Tabs, SegmentedControl and BottomNav and the knobs of Switch and Slider travel as a clear lens. Controls and cards are clear glass, not frosted; only over text, or where a strong colour would hide a label, does the glass tint itself. The renderer loads only when the mode is on. `enableLiquidGlass(root)` no longer takes options, and `LIQUID_GLASS_SELECTOR` is gone.

  Buttons move better in every mode: an elastic swell, a press light that starts under the finger, a gel pull, labels and icons that change out of a soft blur, and `status="success"` with a drawn check.

### Patch Changes

- aa2600f: Faster and smoother motion, and a complete liquid glass mode.

  - Springs are retuned to how quickly they arrive: a press lands in 101 ms, menus in 134 ms. New `--vds-spring-glide` for dialogs, drawers, sidebars and the carousel.
  - Tabs: the indicator can be dragged in every variant, and `TabsPanels` follows it. `draggableIndicator={false}` turns it off.
  - `data-surface-style="liquid-glass"` now covers surfaces and controls through `--vds-control-fill`, `--vds-control-solid-fill`, `--vds-control-backdrop` and `--vds-control-rim`.
  - `enableLiquidGlass` and `useLiquidGlass` bend the page at glass edges in Chromium. Optional.
  - Select plays an exit motion, submenus stay on screen on phones, and the ScrollArea marquee runs the right way in RTL.

- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 9de190c: `data-radius="round"` and `"pill"` now make every one-line control a full capsule: buttons, fields, tabs, segmented controls, menu rows, calendar days. Text areas, cards, dialogs, checkboxes and keycaps keep a finite corner. A control that grows past one line stops at 24px.

  Rows in `Select` and `DropdownMenu` lie 4px inside their panel in every mode, and like `Combobox` rows they take the panel's corner less that inset. New tokens: `--vds-radius-color-picker-swatch`, `--select-content-padding` (replaces `--select-content-padding-block`), `--dropdown-menu-radius` and `--dropdown-menu-padding`.

- 15cf20a: Opening a menu, a select, a popover or a dialog no longer moves the page. A scrollbar that takes room now stays while the page behind is held still; hiding it shifted right-to-left pages that have it on the left. A panel is placed by the resting size of its trigger, so it no longer shifts as a pressed button springs back, and closing it does not scroll the page.

  A select list is as wide as its longest option, never narrower than its trigger, so labels no longer run under shortcuts in the editor's block menu. The editor's menus are opaque in every surface mode. Labels of buttons, tabs, badges and segments wrap between words and never inside one. A popover beside its trigger goes below it when neither side has room, as on a phone.

  Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.

- Updated dependencies [c2f01f0]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [2030b9d]
- Updated dependencies [74ba436]
- Updated dependencies [f2badbc]
- Updated dependencies [aa2600f]
- Updated dependencies [8889fc6]
- Updated dependencies [0c1908a]
- Updated dependencies [e6aa726]
- Updated dependencies [1c6c565]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [15cf20a]
- Updated dependencies [8b9ba15]
- Updated dependencies [9b5353a]
  - @virtari-packages/utils@0.5.0
  - @virtari-packages/react-button@1.2.0

## 4.0.0

### Patch Changes

- Updated dependencies [93cd22a]
  - @virtari-packages/react-button@1.1.0

## 3.0.0

### Patch Changes

- Updated dependencies [08252d7]
  - @virtari-packages/react-button@1.0.0

## 2.0.2

### Patch Changes

- 4bfc69a: Fix radius token behavior in pill mode across the design system.

  - Keep the generic t-shirt radius scale finite in `data-radius="pill"` so raw `sm` and `md` no longer make cards, inputs, code blocks, editor blocks, or date cells fully rounded.
  - Add semantic radius aliases for button, action, input, segmented, code, color picker, editor, date picker, file upload, table, and navigation surfaces.
  - Make true action affordances fully rounded in pill mode, including buttons, toggles, pagination buttons, close buttons, input actions, tabs, and segmented controls.
  - Keep input-like fields rounded but finite in pill mode, with a stronger 16px radius instead of a full capsule.

- Updated dependencies [4bfc69a]
  - @virtari-packages/react-button@0.4.2

## 2.0.1

### Patch Changes

- Updated dependencies [b893c0a]
  - @virtari-packages/react-button@0.4.1

## 2.0.0

### Patch Changes

- Updated dependencies [bdd9b44]
  - @virtari-packages/react-button@0.4.0

## 1.0.1

### Patch Changes

- Updated dependencies [b9889b9]
  - @virtari-packages/react-button@0.3.1

## 1.0.0

### Minor Changes

- 1b6a60e: Rolling update 3 — full design-system pass.
  - **21 new packages graduated to first-class:** react-accordion, react-alert, react-alert-dialog, react-breadcrumb, react-carousel, react-chip, react-code, react-collapsible, react-color-picker, react-command, react-copy-button, react-dialog, react-editor, react-file-upload, react-flag, react-form, react-header, react-icons, react-input, react-kbd, react-label, react-language-picker, react-layout, react-number-input, react-pagination, react-phone-input, react-scroll-area, react-select, react-sidebar, react-switch, react-table, react-tag-input, react-text, react-textarea, react-toast, react-toggle, react-tree-view, react-visually-hidden, react-yoopta-editor.
  - **tokens / utils / utilities:** primitive, helper, and class-generator refinements.
  - **All existing components:** behavior + token polish, RTL fixes, dist-pipeline alignment.
  - **Build pipeline:** missing tsconfig.json added to 5 new packages, pnpm-lock synced with new deps.

### Patch Changes

- Updated dependencies [1b6a60e]
  - @virtari-packages/utils@0.4.0
  - @virtari-packages/react-button@0.3.0
