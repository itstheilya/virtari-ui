# @virtari-packages/react-editor

## 0.5.0

### Minor Changes

- 84b707a: One editor for the web. `Editor` opens what every other Virtari editor wrote, draws it by one table of type, spacing and lines (`docs/editor-content.md`), and keeps text color, highlight, font, size, checklists, indent and comments from HTML. It has callouts and toggles, and now files, formulas, a table of contents, tabs, steps and carousels, which are filled in through a form. A formula is set as mathematics.

  `react-yoopta-editor` is removed, with its `--vds-radius-yoopta-*` tokens. Its documents open in `Editor` after `saveDocument(openDocument(stored).value, "lexical")` from `native-editor-formats`.

### Patch Changes

- aeb16a1: Unify field and container appearance through bordered, tonal and elevated surface roles. Preserve semantic focus and invalid cues and stable control geometry. Add smart ScrollArea visibility and viewport access, quiet native desktop scrollbars, mode-aware nested card radii and tones, and flex-gap Stack spacing.
- 00aab33: The editor's Insert button and the plus beside a block use the primary color roles, so they no longer turn pink in Tonal dark. Undo and redo stand beside the scrolling toolbar row instead of lying over it. The success fill of `OtpInput` keeps its hue on a translucent field. The second line of a `LanguagePicker` trigger is no longer cut at the bottom in Arabic script.
- 55a26b0: An icon beside text has one size for each text size, set by the component that holds the text: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32. It holds in buttons, tabs, chips, navigation, fields, menus, alerts, steps, labels and titles, on the web and in React Native. A `size` on an icon in one of these is ignored; before, it kept the icon at 16 or 20px in every size of the control.

  `Heading` and `Text` have a `leftSection` and a `rightSection` for an icon. The steps are the tokens `--vds-icon-beside-xs` to `--vds-icon-beside-6xl` with `--vds-icon-beside-stroke`, and `ICON_BESIDE` in `native-core`. `virtari check` reports a hand-sized icon as VDS033, and the React Native check as VDN037.

- 5c080c2: A card, option card, accordion, alert, code block, table, timeline or stepper card, drop zone or color picker inside another surface is no longer rounder than that surface allows. Its corner is the corner of the surface less its border and padding, in every radius mode. Surfaces publish that corner as `--vds-radius-fit`, which your own parts can read too. A button whose label wraps keeps the corner of the tallest button instead of growing into a large capsule. The `--vds-radius-color-picker-panel` token is no longer set by default, because the panel follows the picker; a value you set still wins.

  An item in a select, combobox, dropdown menu, command list, navigation submenu or editor menu has the corner of its menu less the border and padding, whether it is hovered, active or selected. It used to stop at the navigation-item role, which left an 8px item in a 20px menu.

- 74ba436: Make installs lighter and pages faster on phones. `react-flag/dynamic` exports `<Flag code>` without the 271 named flags, and PhoneInput and LanguagePicker import it, so a bundler that cannot drop the named flags no longer puts 2 MB of artwork into their first bundle. The generated flags share one wrapper. `virtari-utilities-purge` (also `@virtari-packages/utilities/purge`) writes a stylesheet with only the `vds-u-*` classes an application names. The editor loads its code editor when a Markdown or HTML view first opens. Nested cards that mount together are measured together instead of forcing a layout for each card, and a Combobox finds each item's position from one map instead of searching the list once for every item. `utils` and `charts-core` declare that they have no side effects. A source install copies only the utils helpers a component imports, and every script entry of an installed component loads its styles.
- aa2600f: Faster and smoother motion, and a complete liquid glass mode.

  - Springs are retuned to how quickly they arrive: a press lands in 101 ms, menus in 134 ms. New `--vds-spring-glide` for dialogs, drawers, sidebars and the carousel.
  - Tabs: the indicator can be dragged in every variant, and `TabsPanels` follows it. `draggableIndicator={false}` turns it off.
  - `data-surface-style="liquid-glass"` now covers surfaces and controls through `--vds-control-fill`, `--vds-control-solid-fill`, `--vds-control-backdrop` and `--vds-control-rim`.
  - `enableLiquidGlass` and `useLiquidGlass` bend the page at glass edges in Chromium. Optional.
  - Select plays an exit motion, submenus stay on screen on phones, and the ScrollArea marquee runs the right way in RTL.

- 809f4b4: The thick violet outline and its glow are gone from everything someone types in.

  - A focused text field turns its own 1px edge to ink, in the gray of the page. The brand color stays in the caret. New roles: `--vds-field-focus-border`, `--vds-field-focus-border-error` and `--vds-field-focus-shadow`. `--vds-color-border-input-focus` is now `neutral-11`; it was `primary-9`.
  - `Editor` and `CodeEditor` draw no frame while they are edited, because the caret marks the place. Forced colors still outline them.
  - Buttons, tabs, cards, checkboxes and select triggers keep one clean 2px ring for the keyboard, without the glow around it. An open select shows the same edge as a focused field.
  - The active part of a date or time field is tinted like selected text instead of filled with the primary color.
  - Removed: `--select-trigger-focus-alpha`, `--combobox-trigger-focus-alpha`, `--date-field-focus-alpha` and their `-soft-alpha` partners. Use the `-focus-border-color` tokens; date fields also have `--date-field-focus-shadow`.

- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 35df268: Replace form-control focus outlines with a 4px spread halo using existing primary alpha colors and a soft 180ms shadow transition. Apply the same treatment to selection, date/time, search, file, rich-text and code controls; retain danger alpha for invalid fields. Preserve forced-colors focus indicators and honor reduced-motion preferences without changing token definitions.
- 800f0f5: Align segmented tracks with field radius roles, distinguish Round from Soft controls, and keep keycaps and small checkboxes appropriately bounded. Resolve nested Flow modes, clamp Editor radius subtraction and use a semantic TimeWheel role.

  Keep tab and segment indicators concentric with their tracks, bound vertical pill tracks, adapt boxed corners to radius modes, and honor explicit/provider/ancestor direction. Publish the styles required by standalone SegmentedControl consumers.

  Add shared platform-aware shortcut formatting and KbdShortcut. Match Windows/Linux Control and Apple Command labels with actual key bindings and ARIA metadata. Ignore handled, composing and repeated hotkey events by default; repeated activation can be opted into.

  Restore the actual opener's focus when a controlled CommandDialog closes, including an input that opened it with a shortcut. Preserve consumer autofocus callbacks and overrides.

- 15cf20a: Opening a menu, a select, a popover or a dialog no longer moves the page. A scrollbar that takes room now stays while the page behind is held still; hiding it shifted right-to-left pages that have it on the left. A panel is placed by the resting size of its trigger, so it no longer shifts as a pressed button springs back, and closing it does not scroll the page.

  A select list is as wide as its longest option, never narrower than its trigger, so labels no longer run under shortcuts in the editor's block menu. The editor's menus are opaque in every surface mode. Labels of buttons, tabs, badges and segments wrap between words and never inside one. A popover beside its trigger goes below it when neither side has room, as on a phone.

  Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.

- bf38bfa: Installed source compiles in a strict TypeScript project that has no Node types and reports unused names, such as the default Vite React TypeScript project. The primitives declare the type of `process.env.NODE_ENV` themselves, the avatar image accepts an empty `crossOrigin`, and unused imports and names are gone. `pnpm registry:test` now typechecks every registry file with those compiler options.

  Server rendering: `<Flag code>` and LanguagePicker render with `renderToString` and hydrate without a recoverable error. The server and the first client render show the placeholder, and the artwork of the flag loads after mount; a named flag such as `FlagIr` is still in the server HTML. A failed request for a flag keeps the placeholder instead of throwing. TimeField and the date fields render the gap before AM/PM as one narrow no-break space on every runtime, so a field rendered by Node hydrates in the browser.

  The React Native `charts` item installs `@types/d3-hierarchy` and `@types/d3-sankey`, so it passes strict TypeScript in an application.

- Updated dependencies [c2f01f0]
- Updated dependencies [aeb16a1]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [bf38bfa]
- Updated dependencies [d6baaae]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [2030b9d]
- Updated dependencies [5914a38]
- Updated dependencies [74ba436]
- Updated dependencies [01700a3]
- Updated dependencies [bf38bfa]
- Updated dependencies [f2badbc]
- Updated dependencies [042647f]
- Updated dependencies [aa2600f]
- Updated dependencies [809f4b4]
- Updated dependencies [c052c05]
- Updated dependencies [8889fc6]
- Updated dependencies [0c1908a]
- Updated dependencies [e6aa726]
- Updated dependencies [9de190c]
- Updated dependencies [f57ab4d]
- Updated dependencies [dfc46b1]
- Updated dependencies [34b43ac]
- Updated dependencies [1c6c565]
- Updated dependencies [35df268]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [15cf20a]
- Updated dependencies [bf38bfa]
- Updated dependencies [8b9ba15]
- Updated dependencies [bf38bfa]
- Updated dependencies [9b5353a]
  - @virtari-packages/utils@0.5.0
  - @virtari-packages/react-scroll-area@1.2.0
  - @virtari-packages/react-tabs@1.2.0
  - @virtari-packages/react-color-picker@1.0.1
  - @virtari-packages/react-dialog@2.0.1
  - @virtari-packages/react-file-upload@1.2.0
  - @virtari-packages/react-input@1.1.0
  - @virtari-packages/react-select@1.2.0
  - @virtari-packages/react-textarea@0.4.1
  - @virtari-packages/react-code@0.4.0
  - @virtari-packages/react-button@1.2.0
  - @virtari-packages/react-fieldset@0.4.0
  - @virtari-packages/react-kbd@0.5.0
  - @virtari-packages/react-tooltip@1.1.1
  - @virtari-packages/react-icons@0.4.1

## 0.4.0

### Minor Changes

- 93cd22a: Foundations audit remediation: sizing, spacing, colour and radius defects across the component layer.

  Four parallel audits found eight cases where the code did not do what it said. This fixes them, plus the systemic drift underneath.

  **Functional bugs**

  - **Every modal rendered at 320px.** `.vds-dialog-content` declared `min-inline-size` and `max-inline-size` but never `inline-size`, so a fixed-position box with `width: auto` collapsed onto its floor. The `size` prop only moved a ceiling the content never reached. Sizes now resolve to their declared widths — sm 384px, md 512px, lg 768px, xl 1024px. AlertDialog inherits the fix; CommandDialog gets a proper 640px palette width instead of being pinned to a dialog `md`.
  - **`<Icon color="danger">` did nothing.** All six intents referenced token names that never existed and fell through to `currentColor`. They now read the `--vds-color-icon-*` family, which the token architecture defined for exactly this and which had no consumers.
  - **Selected flow nodes had no selection ring.** `--vds-color-primary-border` did not exist and was referenced without a fallback, making the whole `box-shadow` invalid at computed-value time.
  - **The language picker could not be rebranded.** Four sites resolved to a literal `#6366f1` that neither re-tinted nor darkened. They now use real semantic roles.
  - **Drawer and Dialog bodies sat flush against their headers.** `padding-block-start: 0` on the slot after a header put the first line of content against the tint or rule. Containers now own the gap between adjacent slots, following the model Card already used. Accordion's content seam had the same defect.
  - **The editor's toolbar scroll area was rounder than the toolbar containing it** — an inverted sign. Its video letterbox also used a mode-flipping token and rendered near-white in dark mode.
  - **Input's inline action button radius was dead code.** Its `max()` floor was greater than the input radius in all four radius modes, so the concentric term never won; in pill mode the floor was `9999px`, giving a full circle at a 4px inset.
  - **Segmented tabs were 2px too round.** The concentric gap was hardcoded at `0.125rem` while the list padding token is `0.25rem` — wrong by exactly 2× — and it recomputed from the global token, so a list-radius override never propagated.

  **Accessibility**

  - Placeholders across every input moved from `--vds-color-text-subtle` (4.11:1 light, 3.57:1 dark, 3.07:1 on muted surfaces) to `--vds-color-text-placeholder`, now ~7.6:1. Placeholders are not inactive UI under WCAG 1.4.3.
  - The resting boundary of operable controls moved to `--vds-color-border-interactive`, clearing WCAG 1.4.11's 3:1. `--vds-color-border` was 1.73:1 and served as both divider and control boundary. Hover moved to `neutral-10` so the state stays monotonic in both themes. **Switch changes most:** its track was ~1.4:1, making the control and its white thumb effectively invisible.
  - Disabled states use `--vds-opacity-disabled` instead of eight ad-hoc values, with dim-once resets so nested disabled controls no longer multiply their opacity.
  - Focus rings converge on `--vds-focus-ring-width` / `-offset`, replacing ~20 per-component duplicates.

  **Consistency**

  - 25 stale `--vds-size-*` fallbacks left over from the ramp rebase in `b13ff6f` corrected. They were inert with the tokens package loaded but wrong in the standalone use the packages support.
  - Chip's ramp was shifted a full step, so an unsized Chip was 32px beside a 36px Input. Realigned. Avatar's `lg` moved off a hardcoded `3rem`.
  - Table and DataTable row heights agreed on 32/40/48. They previously meant 44px and 28px under the same token name. DataTable's declared height was also smaller than its own avatar and action cells, making the density token decorative.
  - Textarea's minimum height now scales with `size` instead of being a flat 80px at all seven sizes.
  - `size` is the canonical prop on Input, Textarea, NumberInput and OtpInput; `inputSize` still works and is deprecated.
  - ~190 raw primitive-step colour references migrated to semantic roles, so retuning a role now reaches the components that were bypassing it.
  - 40 files moved from bare `@layer components` (a weaker layer) or no layer at all into `@layer design-system.components`. Unlayered files previously outranked every layer including `utilities`, so consumers could not override them.
  - Off-scale spacing, physical properties that would not mirror in RTL, and two `!important` declarations removed.

  **Breaking**

  - `InputProps` now omits the native `size` attribute to make room for the canonical `size` prop. It was visually inert — `.vds-input` is always full width — and unused across the repo.
  - `react-color-picker`'s ~40 local tokens are renamed `--vds-color-picker-*` → `--color-picker-*`. They sat inside the global `--vds-color-*` namespace and would collide with any future semantic token. Consumers overriding them must update.
  - Table row heights shrink one step; existing tables render denser.
  - Every modal that relied on the 320px collapse will now render at its declared size.

### Patch Changes

- Updated dependencies [93cd22a]
  - @virtari-packages/react-input@1.0.0
  - @virtari-packages/react-color-picker@1.0.0
  - @virtari-packages/react-dialog@2.0.0
  - @virtari-packages/react-button@1.1.0
  - @virtari-packages/react-code@0.3.0
  - @virtari-packages/react-fieldset@0.3.0
  - @virtari-packages/react-file-upload@1.1.0
  - @virtari-packages/react-icons@0.4.0
  - @virtari-packages/react-kbd@0.4.0
  - @virtari-packages/react-scroll-area@1.1.0
  - @virtari-packages/react-select@1.1.0
  - @virtari-packages/react-tabs@1.1.0
  - @virtari-packages/react-textarea@0.4.0
  - @virtari-packages/react-tooltip@1.1.0

## 0.3.6

### Patch Changes

- Updated dependencies [08252d7]
- Updated dependencies [9288f8c]
  - @virtari-packages/react-button@1.0.0
  - @virtari-packages/react-dialog@1.0.0
  - @virtari-packages/react-file-upload@1.0.0
  - @virtari-packages/react-scroll-area@1.0.0
  - @virtari-packages/react-select@1.0.0
  - @virtari-packages/react-tabs@1.0.0
  - @virtari-packages/react-tooltip@1.0.0
  - @virtari-packages/react-color-picker@0.2.7

## 0.3.5

### Patch Changes

- 4bfc69a: Fix radius token behavior in pill mode across the design system.

  - Keep the generic t-shirt radius scale finite in `data-radius="pill"` so raw `sm` and `md` no longer make cards, inputs, code blocks, editor blocks, or date cells fully rounded.
  - Add semantic radius aliases for button, action, input, segmented, code, color picker, editor, date picker, file upload, table, and navigation surfaces.
  - Make true action affordances fully rounded in pill mode, including buttons, toggles, pagination buttons, close buttons, input actions, tabs, and segmented controls.
  - Keep input-like fields rounded but finite in pill mode, with a stronger 16px radius instead of a full capsule.

- Updated dependencies [4bfc69a]
  - @virtari-packages/react-button@0.4.2
  - @virtari-packages/react-code@0.2.1
  - @virtari-packages/react-color-picker@0.2.6
  - @virtari-packages/react-dialog@0.3.1
  - @virtari-packages/react-file-upload@0.2.2
  - @virtari-packages/react-input@0.4.2
  - @virtari-packages/react-scroll-area@0.3.1
  - @virtari-packages/react-select@0.5.1
  - @virtari-packages/react-tabs@0.4.1

## 0.3.4

### Patch Changes

- e3f38c5: Fix editable color and input interactions.

  - Restore native iOS text selection/callout behavior for editable controls and replace transform-based typing motion with a non-geometric pulse.
  - Render gradient stop color popovers as floating solid ColorPicker surfaces so stop editing uses the same single-color picker UI.
  - Make the utilities build cleanup cross-platform so `pnpm run build` works on Windows.

- Updated dependencies [e3f38c5]
  - @virtari-packages/react-color-picker@0.2.5
  - @virtari-packages/react-input@0.4.1
  - @virtari-packages/react-textarea@0.3.2

## 0.3.3

### Patch Changes

- Updated dependencies [b893c0a]
  - @virtari-packages/react-button@0.4.1
  - @virtari-packages/react-input@0.4.0
  - @virtari-packages/react-color-picker@0.2.4

## 0.3.2

### Patch Changes

- Updated dependencies [9d56d6d]
  - @virtari-packages/react-file-upload@0.2.1
  - @virtari-packages/react-color-picker@0.2.3

## 0.3.1

### Patch Changes

- Updated dependencies [bdd9b44]
  - @virtari-packages/react-button@0.4.0
  - @virtari-packages/react-select@0.5.0
  - @virtari-packages/react-color-picker@0.2.2

## 0.3.0

### Minor Changes

- Rolling update 4 — react-flow debut + editor power-up + form-input polish.
  - **react-flow:** new package — flow canvas, badge edges, persistence hook, layout helper, tokens.
  - **react-editor:** EditorTableHoverActions + EditorToolbar overhaul, context/utils/types expansion, theme additions.
  - **react-input / react-number-input / react-textarea:** input CSS refinements.
  - **react-language-picker:** popover/menu CSS additions.
  - **react-select:** Combobox + Select CSS + token tweaks.
  - **react-switch:** Switch CSS + drag hook tuning.

### Patch Changes

- Updated dependencies [b9889b9]
- Updated dependencies
  - @virtari-packages/react-button@0.3.1
  - @virtari-packages/react-input@0.3.1
  - @virtari-packages/react-select@0.4.1
  - @virtari-packages/react-textarea@0.3.1
  - @virtari-packages/react-color-picker@0.2.1

## 0.2.0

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
  - @virtari-packages/react-code@0.2.0
  - @virtari-packages/react-color-picker@0.2.0
  - @virtari-packages/react-dialog@0.3.0
  - @virtari-packages/react-fieldset@0.2.0
  - @virtari-packages/react-file-upload@0.2.0
  - @virtari-packages/react-icons@0.3.0
  - @virtari-packages/react-input@0.3.0
  - @virtari-packages/react-kbd@0.3.0
  - @virtari-packages/react-scroll-area@0.3.0
  - @virtari-packages/react-tabs@0.4.0
  - @virtari-packages/react-textarea@0.3.0
  - @virtari-packages/react-tooltip@0.4.0
