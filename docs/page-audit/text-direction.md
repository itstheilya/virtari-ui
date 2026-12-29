# Mixed-script text direction review

Branch `codex/words-direction`. Scope is the React/web packages.

## Defect and correction

A consumer had to reach into Virtari's internals to read Persian names and mixed-script descriptions on an English page. Their punctuation could appear at the wrong reading end and a constrained name could lose its beginning.

The package-owned text boxes now use the shared core rule in `packages/core/src/base.css`. Existing `vds-control-text` boxes automatically participate. Other package-owned text leaves opt in with the internal `vds-bidi` class. Ordinary editable values use the internal `vds-bidi-field` class.

`unicode-bidi: plaintext` determines each paragraph's base direction from its first strong letter, following the Unicode bidirectional algorithm. `text-align: match-parent` resolves a parent's logical start and end against the parent's layout direction before the paragraph's reading direction is calculated. Text and Heading use their existing label part inside the aligned outer element, including start, end, center and justify alignment. Table cells retain their native alignment and numeric body cells retain their normal formatting. Direction on the surrounding layout, including icon slots, logical padding, and keyboard navigation, stays separate from the direction of the words.

A root LTR document is the default page layout. Explicit nested `dir` scopes (including LTR, RTL and auto), an explicit direction on the text element, and RTL pages retain their native direction. Some primitives already emit a resolved `dir` for navigation or positioning. Their internal `data-vds-dir` marker distinguishes an automatically resolved layout direction from a caller's explicit direction.

A sole implicit `bdi` is marked by the shared `bidiText` helper so the containing truncating paragraph can see its strong text. Explicit direction on a bdi still takes precedence. Bidi isolates embedded among other words retain their isolation. The existing label box draws the ellipsis. The DataTable link cell also has a constrained inline-block text box so it can draw its own ellipsis. Text's label box participates in surrounding multiline clamping. Preserved line breaks and separate paragraphs determine their own direction, while soft wraps remain within the same paragraph.

Input and Textarea retain the native value, ref, events and selection model. Plain text and search values use first-strong direction and logical start alignment. Specialized native types, structured input modes and autocomplete purposes keep their original direction. Password reveal also retains the password field's original direction. Code, numeric values, date/time segments, telephone values and the rich editor's content retain their existing rendering paths.

The feature check for `match-parent`, standard or with the `-webkit-` prefix that Chromium needs, and the `:dir(ltr)` selector let browsers without the support keep their previous rendering. There are no physical text-align declarations or rule exceptions in the change.

`apps/docs/tests/text-direction-quality.html` passes 51 of 51 checks in Chromium 153. Safari and Firefox are not checked. One known limit: in a box cut after several lines, Chromium paints the ellipsis of a right-to-left last line outside the box when that line is shorter than the box.

## Package audit

All 86 directories under `packages/` were considered. 46 packages have source changes. Package manifests are unmodified. The helper stays in the existing utils package. Its separate generated internal source item (`util-bidi-text`) avoids copying the bdi helper into every control-text consumer. The registry budget formula allocates 2816 bytes to that new item (1731 bytes including its source dependency). Every existing budget is unchanged.

| Package source changed | Reason |
| --- | --- |
| core, utils, primitives | Shared paragraph direction, opt-in label/field boxes, sole bdi handling, and distinction between automatic layout dir and explicit dir in tab, radio, select, scroll and menu primitives. |
| react-text, react-table | Aligned typography and table content own reading direction. Truncation uses the actual text box. |
| react-input, react-textarea, react-fieldset, react-label | Free-text field direction, label and description direction, password/structured-value preservation. |
| react-select | Select value/item text, combobox trigger/item/group labels and search input. Combobox is part of this package. |
| react-command, react-dropdown-menu, react-tree-view, react-nav, react-breadcrumb | Menu, search, record and navigation labels, including truncation and generated layout direction. |
| react-tabs, react-segmented-control, react-radio-group, react-checkbox | Existing control-text boxes and labels, card descriptions, group metadata and directional layout boundaries. |
| react-card, react-alert, react-alert-dialog, react-dialog, react-drawer, react-empty-state, react-error-page | Heading, title and description boxes with existing surface layout. |
| react-accordion, react-avatar, react-bottom-nav, react-chip, react-color-ring, react-file-upload, react-separator, react-stepper | Trigger/label boxes, names, filenames, fallback text and descriptions. |
| react-timeline, react-toast, react-tooltip | Titles, descriptions, badges and floating labels. |
| react-data-table | Header, sort, body, footer, group and loading text, plus avatar, text, link and copyable cells and editable cell display. |
| react-charts | HTML legends, captions and name labels. Tooltip labels already have explicit auto direction. Formatted values and chart geometry retain their existing paths. |
| react-date-picker, react-phone-input, react-pagination | Human-readable labels and metadata. Specialized date, telephone and page values keep their native formatting. |
| react-tag-input | Native free-text draft. Committed chips use their existing text boxes. |
| react-carousel, react-scroll-area | Mark automatically resolved layout direction so text inside default LTR layout can still follow its content. |
| react-code | Prose captions participate. Source-code, filename and editing paths retain their existing direction. |

| Package source unchanged | Reason |
| --- | --- |
| react-button, react-badge, react-copy-button, react-toggle | Their existing controlText boxes receive the core behavior. |
| react-button-group, react-collapsible, react-form, react-header, react-layout, react-popover, react-sidebar, react-skeleton | General composition/layout or status containers. Their actual text/control parts provide direction. |
| react-flow, react-color-picker | Compose existing text/Badge/control parts, or render specialized visual/value interfaces. |
| react-language-picker | Existing language-specific bdi, dir and name typography already owns its direction. |
| react-editor | Rich document, code and editing semantics remain owned by the editor. |
| react-number-input, react-otp-input, react-progress, react-slider, react-kbd | Fixed-format numeric/shortcut values retain their native direction. |
| react-switch, react-spinner, react-visually-hidden | Control graphics or invisible accessible text. Associated visible text comes from labels/fields. |
| react-flag, react-icons, react-shaders, react-theme-switch, react-wave | Symbols and graphics, including fixed-position SVG text in theme artwork. |
| charts-core, color-engine, shaders-core, cli, tokens, utilities, surface-bordered, surface-crystal-glass, surface-elevated, surface-glass, surface-liquid-glass | Mathematical, build, token, utility and surface foundations with no user-written visible text slot. |

The `native/` packages and native skills have no source changes or generated changes. No new component, external dependency, color, size or design token was introduced. Package-owned bug repair is the component-decisions ladder step.

## Regression evidence

- Browser fixture `apps/docs/tests/text-direction-quality.html` and `text-direction-quality.tsx` covers Persian, Arabic, Hebrew, mixed/English text, alignment and explicit direction, a sole bdi, ordinary isolates, truncate/clamp specimens, representative controls and table cells, and ordinary/specialized editable values.
- Source tests `scripts/tests/text-direction.test.mjs` cover the bdi helper, fragment and explicit-direction handling, control text grouping, and core's alignment/paragraph rule.
- Documentation instructions in `apps/docs/tests/README.md`, `docs/design-language.md`, `docs/component-quality.md` and the authored AI guidance explain the behavior, browser fallback, and visual review.
- Changeset `.changeset/mixed-script-text-direction.md` assigns a patch to each affected package. No release operations were run.

| Check | Result |
| --- | --- |
| Virtari check on new fixture | Passed, 0 findings and 0 exceptions. |
| Direction and reuse tests | 5 direction and 4 reuse unit tests passed with the Node test runner in one process. The reuse source scan passed for every raw element in its 81 listed source files. The default pnpm test subprocess is denied by the sandbox. |
| comments:check, changesets:check | Passed. |
| ai:build, ai:check | Passed after generating the absent shaders-core declaration output locally. Generated 177 package records and 213 skills. |
| ai:test | Default subprocess test isolation denied. In-process run passed 15/16. The remaining migration-scan test could not launch Node from Node. Running its same fixture and assertions directly passed. |
| registry:build, registry:check | The normal command cannot launch the four source generators. Ran those four generators directly, then the same registry generator with their already-completed invocation omitted from a temporary runner. The build and deterministic check passed (1161 files). |
| registry:test | Registry verification passed for 206 items and 1161 source targets. The default nested compiler launch was denied. The same installed Vite project and compiler options checked in process passed for all 939 TypeScript source files. CLI rule tests passed 12/13 in process. The remaining exit-code test's subprocess was blocked. Direct failing and clean CLI invocations passed the expected exit codes. Full CLI integration suite remains unrun. |
| weight:check | Source-only verification passed, including the newly generated internal utility item. The full JS/CSS gzip bundle measure could not start esbuild (EPERM). |
| typecheck | Workspace command denied recursive process creation. A direct TypeScript check with local workspace package imports mapped to their source exports passed for all web package sources and the new fixture. |
| Changed-package build | Requested builds attempted for all 46 packages. Core CSS built successfully. The 45 JavaScript package builds were blocked by esbuild process creation. Direct PostCSS builds of Chip, Command, DataTable, Input, Heading and Text changed CSS passed. |
| Browser visual review | Chrome/headless Chromium attempts were denied by the sandbox (Mojo access denied). The fixture has not been painted in a browser here. |

The visual review at 375, 768 and 1280px in light, dark and RTL is pending. In particular, the actual painted punctuation order, reading-end ellipsis and multiline clamp, native caret/typed-value alignment, older-browser behavior and pixel-for-pixel English geometry have not been measured. The added text wrappers and link-cell overflow box should receive attention in that review. The source and installed-source checks establish compilation and integration. No package build was published, committed or pushed. No network requests were made by the work. The sandbox's command policy also rejected deletion of the temporary `.direction-browser/` crash profile created during the headless launch attempt. Temporary text runners and fixture files were removed.

## Source file inventory

- **core** — src/base.css
- **primitives** — src/menu/menu.tsx, src/popper/popper.tsx, src/radio-group/radio-group.tsx, src/scroll-area/scroll-area.tsx, src/select/select.tsx, src/tabs/tabs.tsx
- **react-accordion** — src/Accordion.tsx
- **react-alert** — src/Alert.tsx
- **react-alert-dialog** — src/AlertDialog.tsx
- **react-avatar** — src/Avatar.tsx
- **react-bottom-nav** — src/BottomNavItem.tsx
- **react-breadcrumb** — src/Breadcrumb.tsx
- **react-card** — src/Card.tsx
- **react-carousel** — src/Carousel.tsx
- **react-charts** — src/ChartCard.tsx, src/ChartFrame.tsx, src/DonutChart.tsx, src/FunnelChart.tsx, src/GaugeChart.tsx, src/HeatmapChart.tsx, src/RankChart.tsx, src/RingChart.tsx, src/StatusChart.tsx, src/TreemapChart.tsx
- **react-checkbox** — src/CheckboxCard.tsx, src/CheckboxField.tsx, src/CheckboxGroup.tsx, src/PillCheckbox.tsx
- **react-chip** — src/Chip.css, src/Chip.tsx
- **react-code** — src/CodeBlock.tsx, src/CodeEditor.tsx
- **react-color-ring** — src/ColorRing.tsx
- **react-command** — src/Command.css, src/Command.tsx
- **react-data-table** — src/cells/AvatarCell.tsx, src/cells/CopyableCell.tsx, src/cells/LinkCell.tsx, src/cells/TextCell.tsx, src/DataTable.css, src/DataTable.tsx, src/dnd/DndProvider.tsx, src/editing/EditableCell.tsx
- **react-date-picker** — src/DateField.tsx, src/DatePicker.tsx, src/DateRangePicker.tsx, src/picker-overlay.tsx, src/TimeField.tsx
- **react-dialog** — src/Dialog.tsx
- **react-drawer** — src/Drawer.tsx
- **react-dropdown-menu** — src/DropdownMenu.tsx
- **react-empty-state** — src/EmptyState.tsx
- **react-error-page** — src/ErrorPage.tsx
- **react-fieldset** — src/Field.tsx, src/Fieldset.tsx
- **react-file-upload** — src/FileUpload.tsx
- **react-input** — src/Input.css, src/Input.tsx, src/InputField.tsx, src/PasswordInput.tsx
- **react-label** — src/Label.tsx
- **react-nav** — src/context.ts, src/Nav.tsx, src/NavItem.tsx, src/NavList.tsx, src/NavSubmenu.tsx
- **react-pagination** — src/Pagination.tsx
- **react-phone-input** — src/PhoneInputCountrySelect.tsx
- **react-radio-group** — src/PillRadio.tsx, src/RadioCard.tsx, src/RadioField.tsx, src/RadioGroup.tsx, src/SegmentedRadio.tsx
- **react-scroll-area** — src/ScrollArea.tsx
- **react-segmented-control** — src/SegmentedControl.tsx
- **react-select** — src/Combobox.tsx, src/Select.tsx
- **react-separator** — src/Separator.tsx
- **react-stepper** — src/Stepper.tsx
- **react-table** — src/Table.tsx
- **react-tabs** — src/Tabs.tsx
- **react-tag-input** — src/TagInput.tsx
- **react-text** — src/Heading.css, src/Heading.tsx, src/sections.tsx, src/Text.css, src/Text.tsx
- **react-textarea** — src/Textarea.tsx
- **react-timeline** — src/Timeline.tsx
- **react-toast** — src/primitives.tsx, src/ToastItem.tsx
- **react-tooltip** — src/Tooltip.tsx
- **react-tree-view** — src/TreeView.tsx
- **utils** — src/bidiText.ts, src/controlText.ts, src/index.ts

Generated artifacts are under ai/catalog.json, ai/skills/, apps/docs/src/data/generatedTokens.json, registry.json and registry/virtari/. The generated artifacts were produced by the repository generators. scripts/weight-budget.json has only the new internal utility item limit.
