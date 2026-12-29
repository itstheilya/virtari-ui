# @virtari-packages/react-card

## 0.3.1

### Patch Changes

- aeb16a1: Unify field and container appearance through bordered, tonal and elevated surface roles. Preserve semantic focus and invalid cues and stable control geometry. Add smart ScrollArea visibility and viewport access, quiet native desktop scrollbars, mode-aware nested card radii and tones, and flex-gap Stack spacing.
- 55a26b0: An icon beside text has one size for each text size, set by the component that holds the text: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32. It holds in buttons, tabs, chips, navigation, fields, menus, alerts, steps, labels and titles, on the web and in React Native. A `size` on an icon in one of these is ignored; before, it kept the icon at 16 or 20px in every size of the control.

  `Heading` and `Text` have a `leftSection` and a `rightSection` for an icon. The steps are the tokens `--vds-icon-beside-xs` to `--vds-icon-beside-6xl` with `--vds-icon-beside-stroke`, and `ICON_BESIDE` in `native-core`. `virtari check` reports a hand-sized icon as VDS033, and the React Native check as VDN037.

- 5c080c2: A card, option card, accordion, alert, code block, table, timeline or stepper card, drop zone or color picker inside another surface is no longer rounder than that surface allows. Its corner is the corner of the surface less its border and padding, in every radius mode. Surfaces publish that corner as `--vds-radius-fit`, which your own parts can read too. A button whose label wraps keeps the corner of the tallest button instead of growing into a large capsule. The `--vds-radius-color-picker-panel` token is no longer set by default, because the panel follows the picker; a value you set still wins.

  An item in a select, combobox, dropdown menu, command list, navigation submenu or editor menu has the corner of its menu less the border and padding, whether it is hovered, active or selected. It used to stop at the navigation-item role, which left an 8px item in a 20px menu.

- 74ba436: Make installs lighter and pages faster on phones. `react-flag/dynamic` exports `<Flag code>` without the 271 named flags, and PhoneInput and LanguagePicker import it, so a bundler that cannot drop the named flags no longer puts 2 MB of artwork into their first bundle. The generated flags share one wrapper. `virtari-utilities-purge` (also `@virtari-packages/utilities/purge`) writes a stylesheet with only the `vds-u-*` classes an application names. The editor loads its code editor when a Markdown or HTML view first opens. Nested cards that mount together are measured together instead of forcing a layout for each card, and a Combobox finds each item's position from one map instead of searching the list once for every item. `utils` and `charts-core` declare that they have no side effects. A source install copies only the utils helpers a component imports, and every script entry of an installed component loads its styles.
- 794c4bd: The color ring turns without an SVG filter: the band is painted once and the drops move on their own layers. A checkbox or radio card inside a glass card no longer blurs a second time.
- f2badbc: Add static package code rendering, accessible clipboard feedback and shared rendered-field metadata. Improve semantic text contrast, control composition, native form reset, keyboard behavior, nested surfaces and containment in reviewed packages.

  Center control text with shared browser font metrics and separate icon/text slots; preserve ordinary line-box fallback where text-box trimming is unsupported.

- aa2600f: Faster and smoother motion, and a complete liquid glass mode.

  - Springs are retuned to how quickly they arrive: a press lands in 101 ms, menus in 134 ms. New `--vds-spring-glide` for dialogs, drawers, sidebars and the carousel.
  - Tabs: the indicator can be dragged in every variant, and `TabsPanels` follows it. `draggableIndicator={false}` turns it off.
  - `data-surface-style="liquid-glass"` now covers surfaces and controls through `--vds-control-fill`, `--vds-control-solid-fill`, `--vds-control-backdrop` and `--vds-control-rim`.
  - `enableLiquidGlass` and `useLiquidGlass` bend the page at glass edges in Chromium. Optional.
  - Select plays an exit motion, submenus stay on screen on phones, and the ScrollArea marquee runs the right way in RTL.

- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 9b5353a: Establish the Virtari design language with tonal surface roles, purpose-based shape and spacing tokens, and consistent control typography. Remove global optical nudges, allow enlarged text to fit, and standardize logical icon slots across form controls. Existing component APIs and theme modes remain available; defaults intentionally change visually. InputIcon gains an optional logical side.
- Updated dependencies [c2f01f0]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [74ba436]
- Updated dependencies [f2badbc]
- Updated dependencies [aa2600f]
- Updated dependencies [8889fc6]
- Updated dependencies [e6aa726]
- Updated dependencies [1c6c565]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [8b9ba15]
  - @virtari-packages/utils@0.5.0

## 0.3.0

### Minor Changes

- 1b6a60e: Rolling update 3 — full design-system pass.
  - **21 new packages graduated to first-class:** react-accordion, react-alert, react-alert-dialog, react-breadcrumb, react-carousel, react-chip, react-code, react-collapsible, react-color-picker, react-command, react-copy-button, react-dialog, react-editor, react-file-upload, react-flag, react-form, react-header, react-icons, react-input, react-kbd, react-label, react-language-picker, react-layout, react-number-input, react-pagination, react-phone-input, react-scroll-area, react-select, react-sidebar, react-switch, react-table, react-tag-input, react-text, react-textarea, react-toast, react-toggle, react-tree-view, react-visually-hidden, react-yoopta-editor.
  - **tokens / utils / utilities:** primitive, helper, and class-generator refinements.
  - **All existing components:** behavior + token polish, RTL fixes, dist-pipeline alignment.
  - **Build pipeline:** missing tsconfig.json added to 5 new packages, pnpm-lock synced with new deps.

### Patch Changes

- Updated dependencies [1b6a60e]
  - @virtari-packages/utils@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [9727c41]
- Updated dependencies [39d97e8]
  - @virtari-packages/utils@0.3.0

## 0.2.0

### Minor Changes

- 8dd36ce: Initial release of the Virtari design system under the `@virtari-packages` scope on GitHub Packages.
  - Foundations: `tokens` (CSS variables), `core` (reset + layers), `utilities` (utility classes), `utils` (internal helpers).
  - 44 React component packages (button, input, select, dialog, data-table, date-picker, …).
  - Token-driven, RTL-safe (logical properties + `:dir(rtl)`), private to the `Virtari-Packages` GitHub org.

### Patch Changes

- Updated dependencies [8dd36ce]
  - @virtari-packages/utils@0.2.0
