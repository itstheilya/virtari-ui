# @virtari-packages/react-flag

## 0.4.0

### Minor Changes

- 74ba436: Make installs lighter and pages faster on phones. `react-flag/dynamic` exports `<Flag code>` without the 271 named flags, and PhoneInput and LanguagePicker import it, so a bundler that cannot drop the named flags no longer puts 2 MB of artwork into their first bundle. The generated flags share one wrapper. `virtari-utilities-purge` (also `@virtari-packages/utilities/purge`) writes a stylesheet with only the `vds-u-*` classes an application names. The editor loads its code editor when a Markdown or HTML view first opens. Nested cards that mount together are measured together instead of forcing a layout for each card, and a Combobox finds each item's position from one map instead of searching the list once for every item. `utils` and `charts-core` declare that they have no side effects. A source install copies only the utils helpers a component imports, and every script entry of an installed component loads its styles.

### Patch Changes

- ac401c7: Use the historic Lion and Sun artwork for Iran, label the country as Iran, and make date-picker overlays responsive across the full component size ramp while keeping Apply and Cancel reachable.
- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.

- 34b43ac: Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.
- 15cf20a: Opening a menu, a select, a popover or a dialog no longer moves the page. A scrollbar that takes room now stays while the page behind is held still; hiding it shifted right-to-left pages that have it on the left. A panel is placed by the resting size of its trigger, so it no longer shifts as a pressed button springs back, and closing it does not scroll the page.

  A select list is as wide as its longest option, never narrower than its trigger, so labels no longer run under shortcuts in the editor's block menu. The editor's menus are opaque in every surface mode. Labels of buttons, tabs, badges and segments wrap between words and never inside one. A popover beside its trigger goes below it when neither side has room, as on a phone.

  Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.

- bf38bfa: Installed source compiles in a strict TypeScript project that has no Node types and reports unused names, such as the default Vite React TypeScript project. The primitives declare the type of `process.env.NODE_ENV` themselves, the avatar image accepts an empty `crossOrigin`, and unused imports and names are gone. `pnpm registry:test` now typechecks every registry file with those compiler options.

  Server rendering: `<Flag code>` and LanguagePicker render with `renderToString` and hydrate without a recoverable error. The server and the first client render show the placeholder, and the artwork of the flag loads after mount; a named flag such as `FlagIr` is still in the server HTML. A failed request for a flag keeps the placeholder instead of throwing. TimeField and the date fields render the gap before AM/PM as one narrow no-break space on every runtime, so a field rendered by Node hydrates in the browser.

  The React Native `charts` item installs `@types/d3-hierarchy` and `@types/d3-sankey`, so it passes strict TypeScript in an application.

- 8b9ba15: Ship THIRD_PARTY_NOTICES.md, with the full license of Tabler Icons and the other projects these packages include or adapt.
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
