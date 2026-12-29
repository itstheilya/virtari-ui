# @virtari-packages/react-date-picker

## 1.1.1

### Patch Changes

- ac401c7: Use the historic Lion and Sun artwork for Iran, label the country as Iran, and make date-picker overlays responsive across the full component size ramp while keeping Apply and Cancel reachable.
- c2f01f0: Animation can be turned off with `data-motion="none"`.

  - Put it on `<html>` for the whole page, or on any element for what is inside it. `data-motion="full"` inside turns it on again. The system's reduced motion setting always wins. Without the attribute nothing changes.
  - States change at once and closing parts still unmount. Spinner, unknown Progress, Skeleton and a loading Toast keep a slow change of opacity. Carousel autoplay, the ScrollArea marquee and BottomNav auto-hide stop.
  - `@virtari-packages/utils`: `prefersReducedMotion(el?)` now also reads the nearest `data-motion`; new `useReducedMotion(ref?)`, `setMotion(value, el?)` and `watchMotion(listener)`. `createTravel` takes the element that holds the selection as a third argument.
  - Liquid glass keeps its springs, pull and cursor light still inside `data-motion="none"`.
  - See "Turning animation off" in `docs/motion.md` for a line that keeps the choice in `localStorage`.

- aeb16a1: Unify field and container appearance through bordered, tonal and elevated surface roles. Preserve semantic focus and invalid cues and stable control geometry. Add smart ScrollArea visibility and viewport access, quiet native desktop scrollbars, mode-aware nested card radii and tones, and flex-gap Stack spacing.
- 35df268: Fix form-control compatibility: preserve refs and React 19 ref cleanups, honor disabled/read-only controls, retain numeric drafts and tag input focus, batch pasted tags, compose keyboard handlers, and preserve native text editing during IME composition. Stop combobox close from stealing outside focus and move the select clear button outside its trigger button.

  Connect date/time controls to React Aria's native form inputs. Add form association/reset support to composite controls. TagInput submits repeated name/value entries for committed tags; Combobox submits its selected values. OTP supports defaultValue and uncontrolled editing. Phone parsing refreshes when the parser loads and recognizes pasted international numbers.

  Avoid committing table cells on composition confirmation or browser-window blur.

- 55a26b0: An icon beside text has one size for each text size, set by the component that holds the text: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32. It holds in buttons, tabs, chips, navigation, fields, menus, alerts, steps, labels and titles, on the web and in React Native. A `size` on an icon in one of these is ignored; before, it kept the icon at 16 or 20px in every size of the control.

  `Heading` and `Text` have a `leftSection` and a `rightSection` for an icon. The steps are the tokens `--vds-icon-beside-xs` to `--vds-icon-beside-6xl` with `--vds-icon-beside-stroke`, and `ICON_BESIDE` in `native-core`. `virtari check` reports a hand-sized icon as VDS033, and the React Native check as VDN037.

- bf38bfa: A controlled Dialog or Drawer without a Trigger returns focus on close to the element that had it on open, instead of dropping it to the page.

  Select and Combobox listboxes, and Popover, Combobox and date picker popups, take the accessible name of the control that opens them. A consumer `aria-label` or `aria-labelledby` still wins.

  An Alert that closes while the keyboard is on a control inside it moves focus to the next control. A Popover placed beside its trigger no longer runs off a narrow screen.

- 042647f: Parts that were drawn a second time are now the existing components. The calendar's arrows, month and year, and its Cancel and Change buttons are `Button`; the search of the language drawer is an `InputField`; the loading mark of Combobox is `Spinner`; and the icons in Combobox, the date and time fields and the phone field come from the icon set. The `--calendar-nav-*` variables are gone, because the arrows follow the button tokens. Select, Combobox, Chip and Spinner no longer repeat a fallback next to tokens that the base styles always define.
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

- 0c1908a: Soften surface boundaries and add inherited default/strong field tones that preserve tinted backgrounds. Resolve semantic colors within nested themes while retaining appearance intent and honoring contrast preferences.

  Keep button icon/text spacing, section slots and loading content consistent through asChild composition. Add an explicit iconOnly prop, preserve disabled link behavior, bound badge/chip SVG geometry and stabilize field metadata keys.

  Let ScrollArea inherit live ancestor direction unless an explicit direction is supplied.

- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 34b43ac: Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.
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

- bc995b5: Accept typed clock separators and AM/PM suffixes in TimeField and the time segments of DateField, DatePicker and DateRangePicker. Restore the previous value when a suffix follows an ambiguous time, and preserve the date and time zone of time-bearing values.
- 9b5353a: Establish the Virtari design language with tonal surface roles, purpose-based shape and spacing tokens, and consistent control typography. Remove global optical nudges, allow enlarged text to fit, and standardize logical icon slots across form controls. Existing component APIs and theme modes remain available; defaults intentionally change visually. InputIcon gains an optional logical side.
- Updated dependencies [c2f01f0]
- Updated dependencies [aeb16a1]
- Updated dependencies [35df268]
- Updated dependencies [35df268]
- Updated dependencies [35df268]
- Updated dependencies [35df268]
- Updated dependencies [bf38bfa]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [bf38bfa]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [2030b9d]
- Updated dependencies [5914a38]
- Updated dependencies [74ba436]
- Updated dependencies [bf38bfa]
- Updated dependencies [f2badbc]
- Updated dependencies [aa2600f]
- Updated dependencies [809f4b4]
- Updated dependencies [8889fc6]
- Updated dependencies [0c1908a]
- Updated dependencies [e6aa726]
- Updated dependencies [9de190c]
- Updated dependencies [1c6c565]
- Updated dependencies [35df268]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [15cf20a]
- Updated dependencies [bf38bfa]
- Updated dependencies [8b9ba15]
- Updated dependencies [9b5353a]
  - @virtari-packages/utils@0.5.0
  - @virtari-packages/react-drawer@1.1.1
  - @virtari-packages/react-radio-group@1.1.1
  - @virtari-packages/react-dialog@2.0.1
  - @virtari-packages/primitives@1.1.0
  - @virtari-packages/react-button@1.2.0
  - @virtari-packages/react-icons@0.4.1

## 1.1.0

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
  - @virtari-packages/react-dialog@2.0.0
  - @virtari-packages/react-button@1.1.0
  - @virtari-packages/react-drawer@1.1.0
  - @virtari-packages/react-icons@0.4.0
  - @virtari-packages/react-radio-group@1.1.0

## 1.0.0

### Major Changes

- 08252d7: Own the primitive layer: every component now builds on `@virtari-packages/primitives` instead of `@radix-ui/*`.

  The behaviour layer — focus management, keyboard navigation, portalling, dismissable layers, floating positioning — has been forked into a new in-tree package we maintain ourselves. Component behaviour and accessibility are unchanged; what changes is who owns the code and what it writes into the DOM.

  **Breaking — anything that targeted the old names must be updated:**

  - Generated element ids are now prefixed `vds-` instead of `radix-` (e.g. `aria-controls="vds-_r_4o_"`). Affects DOM snapshots and tests that assert on ids.
  - Emitted attributes are now `data-vds-*` instead of `data-radix-*` — `data-vds-popper-content-wrapper`, `data-vds-focus-guard`, `data-vds-collection-item`, `data-vds-select-viewport`, `data-vds-scroll-area-viewport`, `data-vds-menu-content`.
  - Emitted CSS custom properties are now `--vds-*` instead of `--radix-*` — `--vds-popper-available-width`, `--vds-select-trigger-width`, `--vds-accordion-content-height`, `--vds-collapsible-content-height`, and the rest of the popper/toast/slider/scroll-area set.
  - Every `@radix-ui/*` dependency is gone. Apps that render Radix components _inside_ ours via `asChild` were relying on a shared Radix context; that context is no longer shared.

  **Also fixed:** `ScrollArea`'s corner never received its background colour — the stylesheet targeted `[data-radix-scroll-area-corner]`, an attribute the primitive never emitted. The corner now carries `.vds-scroll-area-corner` and the rule matches.

### Patch Changes

- Updated dependencies [08252d7]
  - @virtari-packages/react-button@1.0.0
  - @virtari-packages/react-dialog@1.0.0
  - @virtari-packages/react-drawer@1.0.0
  - @virtari-packages/react-radio-group@1.0.0

## 0.5.2

### Patch Changes

- 4bfc69a: Fix radius token behavior in pill mode across the design system.

  - Keep the generic t-shirt radius scale finite in `data-radius="pill"` so raw `sm` and `md` no longer make cards, inputs, code blocks, editor blocks, or date cells fully rounded.
  - Add semantic radius aliases for button, action, input, segmented, code, color picker, editor, date picker, file upload, table, and navigation surfaces.
  - Make true action affordances fully rounded in pill mode, including buttons, toggles, pagination buttons, close buttons, input actions, tabs, and segmented controls.
  - Keep input-like fields rounded but finite in pill mode, with a stronger 16px radius instead of a full capsule.

- Updated dependencies [4bfc69a]
  - @virtari-packages/react-button@0.4.2
  - @virtari-packages/react-dialog@0.3.1
  - @virtari-packages/react-radio-group@0.5.1

## 0.5.1

### Patch Changes

- b893c0a: Ship the latest component updates across input, drawer, date picker, button, and toast.

  - Add PasswordInput, PasswordInputField, PasswordStrengthMeter, configurable password metrics, standard strength presets, and password strength analysis utilities.
  - Add the Drawer `stretch` prop so consumers can disable overdrag stretching while keeping the existing default behavior.
  - Improve DatePicker and DateRangePicker mobile layouts, including single-month mobile range calendars, full-width mobile surfaces, and inline/popover usage docs.
  - Preserve direct slot children for Button `asChild` rendering.
  - Prevent bottom toast close animation from overriding swipe-exit animation state.

- Updated dependencies [b893c0a]
  - @virtari-packages/react-button@0.4.1
  - @virtari-packages/react-drawer@0.6.0

## 0.5.0

### Minor Changes

- bdd9b44: Migrate redundant `data-*` state attributes to their semantic ARIA equivalents across the design system. Where a component already exposes `aria-busy`, `aria-selected`, `aria-expanded`, `aria-disabled`, or `aria-invalid` on the same element, the duplicate `data-loading` / `data-selected` / `data-expanded` / `data-disabled` / `data-invalid` is removed and the corresponding CSS selectors switch to the ARIA form (`[aria-X="true"]`, plus `:disabled` where applicable for native form controls).

  **Note for consumers:** if you wrote CSS overrides targeting the removed `data-*` attributes (e.g. `.vds-button[data-loading]`, `.vds-table__tr[data-selected="true"]`, `.vds-chip[data-disabled="true"]`), update them to the ARIA selector. Visual behavior, specificity, and component APIs are unchanged — only the styling hook moves.

  Variant attributes (`data-variant`, `data-size`, `data-color`, `data-state`, `data-active`, `data-readonly`, `data-placeholder`, etc.) are intentionally kept where no ARIA equivalent exists.

### Patch Changes

- Updated dependencies [bdd9b44]
  - @virtari-packages/react-button@0.4.0

## 0.4.1

### Patch Changes

- Updated dependencies [b9889b9]
  - @virtari-packages/react-button@0.3.1

## 0.4.0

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
  - @virtari-packages/react-dialog@0.3.0
  - @virtari-packages/react-drawer@0.5.0
  - @virtari-packages/react-icons@0.3.0
  - @virtari-packages/react-radio-group@0.5.0

## 0.3.0

### Minor Changes

- 39d97e8: Rolling update across the design system.
  - **tokens / utils:** primitive and helper refinements.
  - **react-data-table:** toolbar, filter drawer, DnD, and namespace refactor.
  - **react-drawer:** drag hook + Drawer.tsx updates.
  - **react-nav:** submenu context + hook refinements.
  - **react-avatar / react-checkbox / react-radio-group / react-select / react-slider / react-tabs / react-tooltip / react-popover / react-dropdown-menu:** behavior and style polish.
  - **react-date-picker / react-bottom-nav:** follow-up fixes for the latest token cleanup.

### Patch Changes

- Updated dependencies [9727c41]
- Updated dependencies [39d97e8]
  - @virtari-packages/utils@0.3.0
  - @virtari-packages/react-drawer@0.4.0
  - @virtari-packages/react-radio-group@0.4.0
  - @virtari-packages/react-button@0.2.1
  - @virtari-packages/react-dialog@0.2.1
  - @virtari-packages/react-icons@0.2.1

## 0.2.2

### Patch Changes

- Updated dependencies [1132161]
  - @virtari-packages/react-drawer@0.3.0

## 0.2.1

### Patch Changes

- 906caf1: - **NEW:** `@virtari-packages/react-bottom-nav` — mobile-first bottom navigation with Material 3 / iOS / Floating / Underline variants, FAB, badges, safe-area insets, auto-hide, and animated indicator.
  - **react-checkbox:** added `PillCheckbox` variant.
  - **react-language-picker:** added `LanguageMark` component and split internals.
  - **react-date-picker:** minor fixes from the latest token cleanup.

## 0.2.0

### Minor Changes

- 8dd36ce: Initial release of the Virtari design system under the `@virtari-packages` scope on GitHub Packages.
  - Foundations: `tokens` (CSS variables), `core` (reset + layers), `utilities` (utility classes), `utils` (internal helpers).
  - 44 React component packages (button, input, select, dialog, data-table, date-picker, …).
  - Token-driven, RTL-safe (logical properties + `:dir(rtl)`), private to the `Virtari-Packages` GitHub org.

### Patch Changes

- Updated dependencies [8dd36ce]
  - @virtari-packages/utils@0.2.0
  - @virtari-packages/react-button@0.2.0
  - @virtari-packages/react-dialog@0.2.0
  - @virtari-packages/react-drawer@0.2.0
  - @virtari-packages/react-icons@0.2.0
  - @virtari-packages/react-radio-group@0.3.0
