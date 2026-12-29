# @virtari-packages/utils

## 0.5.0

### Minor Changes

- c2f01f0: Animation can be turned off with `data-motion="none"`.

  - Put it on `<html>` for the whole page, or on any element for what is inside it. `data-motion="full"` inside turns it on again. The system's reduced motion setting always wins. Without the attribute nothing changes.
  - States change at once and closing parts still unmount. Spinner, unknown Progress, Skeleton and a loading Toast keep a slow change of opacity. Carousel autoplay, the ScrollArea marquee and BottomNav auto-hide stop.
  - `@virtari-packages/utils`: `prefersReducedMotion(el?)` now also reads the nearest `data-motion`; new `useReducedMotion(ref?)`, `setMotion(value, el?)` and `watchMotion(listener)`. `createTravel` takes the element that holds the selection as a third argument.
  - Liquid glass keeps its springs, pull and cursor light still inside `data-motion="none"`.
  - See "Turning animation off" in `docs/motion.md` for a line that keeps the choice in `localStorage`.

- 769e03c: The highlight of Pagination, the opening of Alert and the tags of TagInput move again in a production build. A minifier writes `350ms` as `.35s`, which was read as a third of a millisecond. `readDuration` in utils reads both.
- f2badbc: Add static package code rendering, accessible clipboard feedback and shared rendered-field metadata. Improve semantic text contrast, control composition, native form reset, keyboard behavior, nested surfaces and containment in reviewed packages.

  Center control text with shared browser font metrics and separate icon/text slots; preserve ordinary line-box fallback where text-box trimming is unsupported.

- aa2600f: Faster and smoother motion, and a complete liquid glass mode.

  - Springs are retuned to how quickly they arrive: a press lands in 101 ms, menus in 134 ms. New `--vds-spring-glide` for dialogs, drawers, sidebars and the carousel.
  - Tabs: the indicator can be dragged in every variant, and `TabsPanels` follows it. `draggableIndicator={false}` turns it off.
  - `data-surface-style="liquid-glass"` now covers surfaces and controls through `--vds-control-fill`, `--vds-control-solid-fill`, `--vds-control-backdrop` and `--vds-control-rim`.
  - `enableLiquidGlass` and `useLiquidGlass` bend the page at glass edges in Chromium. Optional.
  - Select plays an exit motion, submenus stay on screen on phones, and the ScrollArea marquee runs the right way in RTL.

- 8889fc6: Liquid glass is drawn as real glass. `useLiquidGlass()` from `@virtari-packages/surface-liquid-glass/effect` now renders with WebGL2 instead of an SVG filter, so it works on phones and in every current browser: buttons, fields, cards, bars, menus and dialogs bend the page behind them, and the selection of Tabs, SegmentedControl and BottomNav and the knobs of Switch and Slider travel as a clear lens. Controls and cards are clear glass, not frosted; only over text, or where a strong colour would hide a label, does the glass tint itself. The renderer loads only when the mode is on. `enableLiquidGlass(root)` no longer takes options, and `LIQUID_GLASS_SELECTOR` is gone.

  Buttons move better in every mode: an elastic swell, a press light that starts under the finger, a gel pull, labels and icons that change out of a soft blur, and `status="success"` with a drawn check.

- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 1c6c565: Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

  Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

  Fixed: liquid glass set on the document root left buttons and other controls solid.

- 800f0f5: Align segmented tracks with field radius roles, distinguish Round from Soft controls, and keep keycaps and small checkboxes appropriately bounded. Resolve nested Flow modes, clamp Editor radius subtraction and use a semantic TimeWheel role.

  Keep tab and segment indicators concentric with their tracks, bound vertical pill tracks, adapt boxed corners to radius modes, and honor explicit/provider/ancestor direction. Publish the styles required by standalone SegmentedControl consumers.

  Add shared platform-aware shortcut formatting and KbdShortcut. Match Windows/Linux Control and Apple Command labels with actual key bindings and ARIA metadata. Ignore handled, composing and repeated hotkey events by default; repeated activation can be opted into.

  Restore the actual opener's focus when a controlled CommandDialog closes, including an input that opened it with a shortcut. Preserve consumer autofocus callbacks and overrides.

### Patch Changes

- bf38bfa: The traveling highlight measures its row again when the list changes size, so the first highlighted Combobox row covers the whole row when the popup takes the width of its trigger.
- 35df268: Fix form-control compatibility: preserve refs and React 19 ref cleanups, honor disabled/read-only controls, retain numeric drafts and tag input focus, batch pasted tags, compose keyboard handlers, and preserve native text editing during IME composition. Stop combobox close from stealing outside focus and move the select clear button outside its trigger button.

  Connect date/time controls to React Aria's native form inputs. Add form association/reset support to composite controls. TagInput submits repeated name/value entries for committed tags; Combobox submits its selected values. OTP supports defaultValue and uncontrolled editing. Phone parsing refreshes when the parser loads and recognizes pasted international numbers.

  Avoid committing table cells on composition confirmation or browser-window blur.

- 74ba436: Make installs lighter and pages faster on phones. `react-flag/dynamic` exports `<Flag code>` without the 271 named flags, and PhoneInput and LanguagePicker import it, so a bundler that cannot drop the named flags no longer puts 2 MB of artwork into their first bundle. The generated flags share one wrapper. `virtari-utilities-purge` (also `@virtari-packages/utilities/purge`) writes a stylesheet with only the `vds-u-*` classes an application names. The editor loads its code editor when a Markdown or HTML view first opens. Nested cards that mount together are measured together instead of forcing a layout for each card, and a Combobox finds each item's position from one map instead of searching the list once for every item. `utils` and `charts-core` declare that they have no side effects. A source install copies only the utils helpers a component imports, and every script entry of an installed component loads its styles.
- 4b183c4: Dragging with a finger holds. In Tabs, SegmentedControl and BottomNav a finger may start on any item of a row that does not scroll, not only on the selected one: the browser took such a touch away before. A finger that rests on an item calls the selection to it, a tap that wavers stays a tap, and an item is chosen after a drag that ends where it began. A Slider's thumb keeps its place under the finger that holds it, and a touch that scrolls the page past a Slider or Switch leaves its value alone. The divider between two DataTable columns is wide enough for a fingertip. The mouse works as before.
- 8b9ba15: Ship THIRD_PARTY_NOTICES.md, with the full license of Tabler Icons and the other projects these packages include or adapt.

## 0.4.0

### Minor Changes

- 1b6a60e: Rolling update 3 — full design-system pass.
  - **21 new packages graduated to first-class:** react-accordion, react-alert, react-alert-dialog, react-breadcrumb, react-carousel, react-chip, react-code, react-collapsible, react-color-picker, react-command, react-copy-button, react-dialog, react-editor, react-file-upload, react-flag, react-form, react-header, react-icons, react-input, react-kbd, react-label, react-language-picker, react-layout, react-number-input, react-pagination, react-phone-input, react-scroll-area, react-select, react-sidebar, react-switch, react-table, react-tag-input, react-text, react-textarea, react-toast, react-toggle, react-tree-view, react-visually-hidden, react-yoopta-editor.
  - **tokens / utils / utilities:** primitive, helper, and class-generator refinements.
  - **All existing components:** behavior + token polish, RTL fixes, dist-pipeline alignment.
  - **Build pipeline:** missing tsconfig.json added to 5 new packages, pnpm-lock synced with new deps.

## 0.3.0

### Minor Changes

- 9727c41: Second rolling update.

  - **react-data-table:** sticky utilities, toolbar and filter-drawer polish, DnD refinements.
  - **react-drawer / react-popover / react-dropdown-menu:** overlay behavior fixes.
  - **react-nav:** submenu + sticky interop.
  - **tokens / utils / react-avatar / react-slider / react-tabs / react-tooltip:** token + behavior polish.

- 39d97e8: Rolling update across the design system.
  - **tokens / utils:** primitive and helper refinements.
  - **react-data-table:** toolbar, filter drawer, DnD, and namespace refactor.
  - **react-drawer:** drag hook + Drawer.tsx updates.
  - **react-nav:** submenu context + hook refinements.
  - **react-avatar / react-checkbox / react-radio-group / react-select / react-slider / react-tabs / react-tooltip / react-popover / react-dropdown-menu:** behavior and style polish.
  - **react-date-picker / react-bottom-nav:** follow-up fixes for the latest token cleanup.

## 0.2.0

### Minor Changes

- 8dd36ce: Initial release of the Virtari design system under the `@virtari-packages` scope on GitHub Packages.
  - Foundations: `tokens` (CSS variables), `core` (reset + layers), `utilities` (utility classes), `utils` (internal helpers).
  - 44 React component packages (button, input, select, dialog, data-table, date-picker, …).
  - Token-driven, RTL-safe (logical properties + `:dir(rtl)`), private to the `Virtari-Packages` GitHub org.
