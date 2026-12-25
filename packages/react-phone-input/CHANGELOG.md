# @virtari-packages/react-phone-input

## 1.1.0

### Minor Changes

- bf38bfa: Add optional label props for text that was fixed in English, each with the old text as its default: `browseLabel`, `emptyLabel` and `filesLabel` on FileUploadInput, `incrementLabel` and `decrementLabel` on NumberInput, `pageLabel` on PaginationPages, `countryAnnouncement` on PhoneInput, and `completeLabel` and `errorLabel` on Stepper.

  Stepper now tells screen readers that a step is complete or failed. PhoneInput announces a country change in its `locale`. The LanguagePicker drawer title and buttons follow `uiLocale`.

### Patch Changes

- ac401c7: Use the historic Lion and Sun artwork for Iran, label the country as Iran, and make date-picker overlays responsive across the full component size ramp while keeping Apply and Cancel reachable.
- 35df268: Fix form-control compatibility: preserve refs and React 19 ref cleanups, honor disabled/read-only controls, retain numeric drafts and tag input focus, batch pasted tags, compose keyboard handlers, and preserve native text editing during IME composition. Stop combobox close from stealing outside focus and move the select clear button outside its trigger button.

  Connect date/time controls to React Aria's native form inputs. Add form association/reset support to composite controls. TagInput submits repeated name/value entries for committed tags; Combobox submits its selected values. OTP supports defaultValue and uncontrolled editing. Phone parsing refreshes when the parser loads and recognizes pasted international numbers.

  Avoid committing table cells on composition confirmation or browser-window blur.

- e085f4e: Default phone inputs to United States and +1, and add an allowedCountries restriction that selects the first permitted country when US is unavailable.
- 74ba436: Make installs lighter and pages faster on phones. `react-flag/dynamic` exports `<Flag code>` without the 271 named flags, and PhoneInput and LanguagePicker import it, so a bundler that cannot drop the named flags no longer puts 2 MB of artwork into their first bundle. The generated flags share one wrapper. `virtari-utilities-purge` (also `@virtari-packages/utilities/purge`) writes a stylesheet with only the `vds-u-*` classes an application names. The editor loads its code editor when a Markdown or HTML view first opens. Nested cards that mount together are measured together instead of forcing a layout for each card, and a Combobox finds each item's position from one map instead of searching the list once for every item. `utils` and `charts-core` declare that they have no side effects. A source install copies only the utils helpers a component imports, and every script entry of an installed component loads its styles.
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

- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 34b43ac: Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.
- 35df268: Replace form-control focus outlines with a 4px spread halo using existing primary alpha colors and a soft 180ms shadow transition. Apply the same treatment to selection, date/time, search, file, rich-text and code controls; retain danger alpha for invalid fields. Preserve forced-colors focus indicators and honor reduced-motion preferences without changing token definitions.
- 15cf20a: Opening a menu, a select, a popover or a dialog no longer moves the page. A scrollbar that takes room now stays while the page behind is held still; hiding it shifted right-to-left pages that have it on the left. A panel is placed by the resting size of its trigger, so it no longer shifts as a pressed button springs back, and closing it does not scroll the page.

  A select list is as wide as its longest option, never narrower than its trigger, so labels no longer run under shortcuts in the editor's block menu. The editor's menus are opaque in every surface mode. Labels of buttons, tabs, badges and segments wrap between words and never inside one. A popover beside its trigger goes below it when neither side has room, as on a phone.

  Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.

- bf38bfa: Installed source compiles in a strict TypeScript project that has no Node types and reports unused names, such as the default Vite React TypeScript project. The primitives declare the type of `process.env.NODE_ENV` themselves, the avatar image accepts an empty `crossOrigin`, and unused imports and names are gone. `pnpm registry:test` now typechecks every registry file with those compiler options.

  Server rendering: `<Flag code>` and LanguagePicker render with `renderToString` and hydrate without a recoverable error. The server and the first client render show the placeholder, and the artwork of the flag loads after mount; a named flag such as `FlagIr` is still in the server HTML. A failed request for a flag keeps the placeholder instead of throwing. TimeField and the date fields render the gap before AM/PM as one narrow no-break space on every runtime, so a field rendered by Node hydrates in the browser.

  The React Native `charts` item installs `@types/d3-hierarchy` and `@types/d3-sankey`, so it passes strict TypeScript in an application.

- 8b9ba15: Ship THIRD_PARTY_NOTICES.md, with the full license of Tabler Icons and the other projects these packages include or adapt.
- 9b5353a: Establish the Virtari design language with tonal surface roles, purpose-based shape and spacing tokens, and consistent control typography. Remove global optical nudges, allow enlarged text to fit, and standardize logical icon slots across form controls. Existing component APIs and theme modes remain available; defaults intentionally change visually. InputIcon gains an optional logical side.
- Updated dependencies [ac401c7]
- Updated dependencies [c2f01f0]
- Updated dependencies [aeb16a1]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [bf38bfa]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [74ba436]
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
- Updated dependencies [dfc46b1]
- Updated dependencies [34b43ac]
- Updated dependencies [1c6c565]
- Updated dependencies [35df268]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [15cf20a]
- Updated dependencies [bf38bfa]
- Updated dependencies [8b9ba15]
- Updated dependencies [9b5353a]
  - @virtari-packages/react-flag@0.4.0
  - @virtari-packages/utils@0.5.0
  - @virtari-packages/react-input@1.1.0
  - @virtari-packages/react-select@1.2.0
  - @virtari-packages/primitives@1.1.0
  - @virtari-packages/react-icons@0.4.1

## 1.0.1

### Patch Changes

- Updated dependencies [93cd22a]
  - @virtari-packages/react-input@1.0.0
  - @virtari-packages/react-select@1.1.0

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
  - @virtari-packages/react-select@1.0.0

## 0.3.5

### Patch Changes

- Updated dependencies [4bfc69a]
  - @virtari-packages/react-input@0.4.2
  - @virtari-packages/react-select@0.5.1

## 0.3.4

### Patch Changes

- e3f38c5: Fix editable color and input interactions.

  - Restore native iOS text selection/callout behavior for editable controls and replace transform-based typing motion with a non-geometric pulse.
  - Render gradient stop color popovers as floating solid ColorPicker surfaces so stop editing uses the same single-color picker UI.
  - Make the utilities build cleanup cross-platform so `pnpm run build` works on Windows.

- Updated dependencies [e3f38c5]
  - @virtari-packages/react-input@0.4.1

## 0.3.3

### Patch Changes

- Updated dependencies [b893c0a]
  - @virtari-packages/react-input@0.4.0

## 0.3.2

### Patch Changes

- Updated dependencies [bdd9b44]
  - @virtari-packages/react-select@0.5.0

## 0.3.1

### Patch Changes

- Updated dependencies
  - @virtari-packages/react-input@0.3.1
  - @virtari-packages/react-select@0.4.1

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
  - @virtari-packages/react-flag@0.3.0
  - @virtari-packages/react-input@0.3.0
  - @virtari-packages/react-select@0.4.0

## 0.2.1

### Patch Changes

- Updated dependencies [9727c41]
- Updated dependencies [39d97e8]
  - @virtari-packages/utils@0.3.0
  - @virtari-packages/react-select@0.3.0
  - @virtari-packages/react-flag@0.2.1
  - @virtari-packages/react-input@0.2.1

## 0.2.0

### Minor Changes

- 8dd36ce: Initial release of the Virtari design system under the `@virtari-packages` scope on GitHub Packages.
  - Foundations: `tokens` (CSS variables), `core` (reset + layers), `utilities` (utility classes), `utils` (internal helpers).
  - 44 React component packages (button, input, select, dialog, data-table, date-picker, …).
  - Token-driven, RTL-safe (logical properties + `:dir(rtl)`), private to the `Virtari-Packages` GitHub org.

### Patch Changes

- Updated dependencies [8dd36ce]
  - @virtari-packages/utils@0.2.0
  - @virtari-packages/react-flag@0.2.0
  - @virtari-packages/react-input@0.2.0
  - @virtari-packages/react-select@0.2.0
