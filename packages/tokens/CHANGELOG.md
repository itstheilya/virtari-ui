# @virtari-packages/tokens

## 0.7.0

### Minor Changes

- 4ec22f1: Add the Virtari charts pack: 19 charts on Recharts with one shared look, legend, tooltip, card, table view and motion, plus `charts-core`, the types, formats, springs and geometry that the React Native charts share.

  The categorical chart colors change. `--vds-color-chart-2` to `--vds-color-chart-8` are now fixed hues in an order that stays apart for color-blind readers, and no longer reuse the success, warning and danger colors. New tokens: `--vds-color-chart-scale-0` to `-5`, `--vds-color-chart-positive`, `-negative`, `-neutral`, `-grid` and `-track`.

- c2f01f0: Animation can be turned off with `data-motion="none"`.

  - Put it on `<html>` for the whole page, or on any element for what is inside it. `data-motion="full"` inside turns it on again. The system's reduced motion setting always wins. Without the attribute nothing changes.
  - States change at once and closing parts still unmount. Spinner, unknown Progress, Skeleton and a loading Toast keep a slow change of opacity. Carousel autoplay, the ScrollArea marquee and BottomNav auto-hide stop.
  - `@virtari-packages/utils`: `prefersReducedMotion(el?)` now also reads the nearest `data-motion`; new `useReducedMotion(ref?)`, `setMotion(value, el?)` and `watchMotion(listener)`. `createTravel` takes the element that holds the selection as a third argument.
  - Liquid glass keeps its springs, pull and cursor light still inside `data-motion="none"`.
  - See "Turning animation off" in `docs/motion.md` for a line that keeps the choice in `localStorage`.

- aeb16a1: Unify field and container appearance through bordered, tonal and elevated surface roles. Preserve semantic focus and invalid cues and stable control geometry. Add smart ScrollArea visibility and viewport access, quiet native desktop scrollbars, mode-aware nested card radii and tones, and flex-gap Stack spacing.
- d6baaae: New typefaces. Latin text uses Geist and code uses Geist Mono, in place of Inter and JetBrains Mono. Persian stays on Vazirmatn. Arabic uses Readex Pro wherever the page or an element is marked `lang="ar"`; the new `--vds-font-arabic` token holds that stack. `--vds-font-sans` now lists Geist before Vazirmatn so Latin letters and digits come from Geist.
- 55a26b0: An icon beside text has one size for each text size, set by the component that holds the text: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32. It holds in buttons, tabs, chips, navigation, fields, menus, alerts, steps, labels and titles, on the web and in React Native. A `size` on an icon in one of these is ignored; before, it kept the icon at 16 or 20px in every size of the control.

  `Heading` and `Text` have a `leftSection` and a `rightSection` for an icon. The steps are the tokens `--vds-icon-beside-xs` to `--vds-icon-beside-6xl` with `--vds-icon-beside-stroke`, and `ICON_BESIDE` in `native-core`. `virtari check` reports a hand-sized icon as VDS033, and the React Native check as VDN037.

- 84b707a: One editor for the web. `Editor` opens what every other Virtari editor wrote, draws it by one table of type, spacing and lines (`docs/editor-content.md`), and keeps text color, highlight, font, size, checklists, indent and comments from HTML. It has callouts and toggles, and now files, formulas, a table of contents, tabs, steps and carousels, which are filled in through a form. A formula is set as mathematics.

  `react-yoopta-editor` is removed, with its `--vds-radius-yoopta-*` tokens. Its documents open in `Editor` after `saveDocument(openDocument(stored).value, "lexical")` from `native-editor-formats`.

- 476658e: Add page spacing tokens for the distances between columns, sections and blocks: `--vds-page-gap-heading`, `-block`, `-part`, `-section` and `-column`, with `--vds-page-padding-start` and `-end`. The design rules say which one goes where.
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

- 9de190c: `data-radius="round"` and `"pill"` now make every one-line control a full capsule: buttons, fields, tabs, segmented controls, menu rows, calendar days. Text areas, cards, dialogs, checkboxes and keycaps keep a finite corner. A control that grows past one line stops at 24px.

  Rows in `Select` and `DropdownMenu` lie 4px inside their panel in every mode, and like `Combobox` rows they take the panel's corner less that inset. New tokens: `--vds-radius-color-picker-swatch`, `--select-content-padding` (replaces `--select-content-padding-block`), `--dropdown-menu-radius` and `--dropdown-menu-padding`.

- 1c6c565: Every surface mode other than tonal is now its own install, so an application ships only the mode it uses. Add one with `virtari init --surface <mode>` or `virtari add surface-<mode>`, or import `@virtari-packages/surface-<mode>` after the tokens.

  Breaking: `@virtari-packages/tokens` contains tonal only, and `enableLiquidGlass` and `useLiquidGlass` moved from `@virtari-packages/utils` to `@virtari-packages/surface-liquid-glass/effect`.

  Fixed: liquid glass set on the document root left buttons and other controls solid.

- 26c4dc7: Replace the neutral scale with one gray family ("Virtari Slate", hue 265) driven by `--vds-neutral-hue` and `--vds-neutral-chroma`, and stop mixing primary into surfaces. Give each surface mode its own color roles and add the `liquid-glass` mode next to tonal, bordered, elevated and glass. Add `--vds-canvas-bg`, `--vds-field-indicator`, navigation and overlay border, shadow and backdrop roles, and glass fills at computed opacity floors. Overlays now carry a shadow in every mode. Shadows use the neutral hue in light and triple strength in dark. Raise disabled text to neutral-9, intent icons to step 11, the dark focus ring to primary-10, and the light warning ring and strong border to warning-11; apply the dark chart colors to dark-oled.
- 1a14d0a: Tonal mode separates its layers again. In light the canvas is step 3 and surfaces and navigation are step 1 (new inputs `--vds-color-mode-canvas-tonal` and `--vds-color-mode-surface-tonal`), where they used to be steps 1 and 2 and read as one sheet. In dark, surfaces and navigation move from step 2 to step 3 for the same reason. Bordered mode keeps its step 1 canvas through its own input. Progress tracks, Toggle and CopyButton fills are translucent so they stay visible on the tinted canvas.
- d7df0c9: New brand colors. Primary is Ultraviolet (hue 292, step 9 `oklch(0.520 0.270 292)`), accent is a bright lime (hue 130) with dark ink, and the gray scale takes hue 292 at chroma 1.2. `--vds-color-on-accent` is dark, and accent icons and strong accent borders use step 11. The color engine defaults follow the new neutral hue. `--vds-color-chart-7` changes from violet to deep teal (ice in dark) so it stays apart from the violet `chart-1`.
- 9b5353a: Establish the Virtari design language with tonal surface roles, purpose-based shape and spacing tokens, and consistent control typography. Remove global optical nudges, allow enlarged text to fit, and standardize logical icon slots across form controls. Existing component APIs and theme modes remain available; defaults intentionally change visually. InputIcon gains an optional logical side.

### Patch Changes

- 5c080c2: A card, option card, accordion, alert, code block, table, timeline or stepper card, drop zone or color picker inside another surface is no longer rounder than that surface allows. Its corner is the corner of the surface less its border and padding, in every radius mode. Surfaces publish that corner as `--vds-radius-fit`, which your own parts can read too. A button whose label wraps keeps the corner of the tallest button instead of growing into a large capsule. The `--vds-radius-color-picker-panel` token is no longer set by default, because the panel follows the picker; a value you set still wins.

  An item in a select, combobox, dropdown menu, command list, navigation submenu or editor menu has the corner of its menu less the border and padding, whether it is hovered, active or selected. It used to stop at the navigation-item role, which left an 8px item in a 20px menu.

- 2030b9d: `--vds-color-neutral-bg` is translucent (`neutral-a4`), and the hover and pressed fills of the contrast soft Button and the neutral Badge follow, so a neutral tint no longer disappears on a layer of its own step. Layer separation is now tested: 1.10:1 between a canvas and what sits on it and 1.05:1 for fills, for the shipped tokens and for every gray and brand scale the color engine can generate. `--vds-color-bg-muted`, `--vds-color-bg-disabled` and `--vds-color-skeleton` move from step 3 to step 4 (shimmer to step 5, the dark selected segment to step 6), so tracks, tints and skeletons show on the Tonal canvas and on dark surfaces.
- 5914a38: Lift the selected segment above its track in dark themes with the new `--vds-color-segment-selected` token.
- f2badbc: Add static package code rendering, accessible clipboard feedback and shared rendered-field metadata. Improve semantic text contrast, control composition, native form reset, keyboard behavior, nested surfaces and containment in reviewed packages.

  Center control text with shared browser font metrics and separate icon/text slots; preserve ordinary line-box fallback where text-box trimming is unsupported.

- 16a1ed7: Skeletons can wave: `<Skeleton animation="wave">` passes a soft light over one, and `SkeletonGroup` passes a single light over every skeleton inside it, in the reading direction. With reduced motion or `data-motion="none"` they only breathe. `animation="none"` holds a skeleton still.
- e617764: Soften borders. Container, navigation and overlay borders in bordered mode use `neutral-a4` instead of step 6, field borders use `neutral-a6` (`neutral-a8` on hover) instead of `neutral-a9`, the field bottom line is transparent by default, and the light tonal header and sidebar sit on step 2 instead of step 3. Increased contrast and focus keep the strong edge.
- 800f0f5: Align segmented tracks with field radius roles, distinguish Round from Soft controls, and keep keycaps and small checkboxes appropriately bounded. Resolve nested Flow modes, clamp Editor radius subtraction and use a semantic TimeWheel role.

  Keep tab and segment indicators concentric with their tracks, bound vertical pill tracks, adapt boxed corners to radius modes, and honor explicit/provider/ancestor direction. Publish the styles required by standalone SegmentedControl consumers.

  Add shared platform-aware shortcut formatting and KbdShortcut. Match Windows/Linux Control and Apple Command labels with actual key bindings and ARIA metadata. Ignore handled, composing and repeated hotkey events by default; repeated activation can be opted into.

  Restore the actual opener's focus when a controlled CommandDialog closes, including an input that opened it with a shortcut. Preserve consumer autofocus callbacks and overrides.

- 8b9ba15: Ship THIRD_PARTY_NOTICES.md, with the full license of Tabler Icons and the other projects these packages include or adapt.
- 655bc97: Make the field fill and the surface hover and active fills translucent neutral alphas so they stay visible on navigation, dark overlays and glass, and raise dark neutral-a10 to 52% so field hover is distinct from rest.

## 0.6.0

### Minor Changes

- cec42d2: Every solid intent state now clears WCAG AA, in both themes.

  All 36 pairings — 6 intents × solid/hover/active × light/dark — were measured from actual browser rendering, not computed. That distinction mattered: an offline CSS Color 4 gamut mapping reported `success` and `info` as passing at 4.55–4.57:1, while the browser rendered them at 4.22–4.41:1. Those chromas sit outside sRGB and browsers clip differently than the spec's mapping, so the numbers were corrected against what actually paints.

  **Solid (step 9)**

  |                 | before | after  |
  | --------------- | ------ | ------ |
  | light `accent`  | 3.27:1 | 4.62:1 |
  | light `success` | 4.35:1 | 4.58:1 |
  | light `info`    | 4.22:1 | 4.56:1 |
  | dark `success`  | 4.41:1 | 4.58:1 |
  | dark `info`     | 4.22:1 | 4.56:1 |

  Hue and chroma are held; only lightness moves, by the minimum that clears the bar. `accent` and `info` now resolve to one value across both modes.

  **Hover and active are decoupled from steps 10 and 11.**

  Those steps serve two roles: `{intent}-solid-hover`/`-active` are _backgrounds_ under `on-{intent}` ink, while `{intent}-text-muted`/`-text` are _foregrounds_ on the page canvas. Whenever the ladder runs toward the ink, the roles agree; whenever it runs away, they conflict.

  - **Dark, white ink.** Steps 10 and 11 must be light to work as text on a dark canvas — which is exactly what made them fail as solids: hover measured 2.69–3.33:1, active 1.98–2.23:1. Lightening cannot fix it, because step 9 already sits at the lightest value clearing 4.5:1. So dark solids now darken on hover, matching what light mode already did — one behaviour in both themes. Derived from step 9 with `color-mix`, so a brand that retunes its solid gets correct interaction states for free.
  - **Light, black ink (`warning`).** The mirror image. Light `warning-11` is 3.47:1 under black as a solid, while lightening it pushes warning _text_ toward the canvas. The luminance window satisfying both roles is 0.005 wide — real, but it would not survive a brand retune. Warning's pressed state gets its own tone at 5.28:1, still darker than hover so a press reads as a press.

  Dark `warning` needed no exception: there the ladder lightens toward step 11, both roles agree, and it already measured 11.77:1.

## 0.5.0

### Minor Changes

- 374334c: Fix the token foundations: undefined names, dark-mode contrast, and the missing interior-spacing and radius-composition tiers.

  **Contrast (behavioural — colours change)**

  - `--vds-color-on-warning` was `neutral-12`, which is dark ink in light mode and near-white in dark. Every warning solid rendered white-on-amber at 2.19:1 as soon as the theme flipped. It now points at `--vds-color-black`, which is mode-independent like amber itself: 7.78:1 in both modes.
  - Dark-mode `{primary,success,info,danger,accent}-9` carried white text at 3.27–4.01:1. Lightness lowered to the highest value on the scale's grid that still clears 4.5:1, with hue and chroma held exactly: primary `0.610→0.575`, success `0.610→0.545`, danger `0.620→0.585`, info `0.620→0.555`, accent `0.665→0.580`. `warning-9` is unchanged — it carries black ink.
  - `--vds-color-text-placeholder` moves from `neutral-9` (4.11:1 light / 3.57:1 dark) to `neutral-11` (7.77:1 / 7.60:1).
  - The dark intent ramp now also applies under `[data-theme="dark-oled"]`. It always should have: the OLED block overrides step 1 only, which is only coherent if steps 2–12 come from the dark ladder. Previously an OLED page got the light-mode intent ramp on a pure-black canvas.
  - `color-scheme` on bare `:root` narrows from `light dark` to `light`. Nothing in the system implements `prefers-color-scheme`, so the wider value made the browser darken the surfaces it owns — scrollbars, form controls, autofill, `<select>` popups — while every token stayed light. `[data-theme="dark"]` still declares `dark`.

  **New tokens**

  - `colors/aliases.css` defines the ~40 names components were already typing but that resolved to nothing, so those `var()` lookups stopped falling through to hardcoded hex: bare intent names (`--vds-color-primary`), the `*-emphasis` / `*-on-emphasis` / `*-muted` / `*-muted-text` / `*-subtle` families, `--vds-color-neutral-solid` / `-bg`, the `overlay*` spelling of `scrim*`, and the `sky-11` / `emerald-11` / `violet-11` syntax-highlight hues used by `react-editor`.
  - `--vds-color-border-interactive` (`neutral-9`) — the first neutral step that clears WCAG 1.4.11's 3:1 for the boundary of an operable control. `--vds-color-border` is a divider weight (1.73:1) and was being used for both.
  - `--vds-opacity-disabled` — one disabled opacity, replacing eight ad-hoc values.
  - `--vds-focus-ring-width` / `--vds-focus-ring-offset` — replacing ~20 per-component duplicates.
  - `spacing/semantic.css` — the interior-spacing tier: `--vds-surface-padding-inline/-block`, `--vds-slot-gap`, `--vds-stack-gap`, `--vds-cluster-gap`, `--vds-label-gap`, `--vds-control-padding-inline` and `-emphasis`. Strictly ordered, so nested groupings stay legible.
  - `--vds-surface-width-{xs,sm,md,lg,xl,2xl}` in `sizing.css` — overlay widths. Dialogs had been sized with `--vds-space-*`, which couples every overlay's width to the spacing ramp.

  **Radius**

  - `--vds-radius-0` was unitless `0`, which is a `<number>`, not a `<length>` — so any `calc()` subtracting a length from it was invalid and dropped the whole declaration. Now `0px`.
  - New `radii/nesting.css` adds the concentricity channel: a container opts in with `data-radius-host` and publishes `--vds-radius-host-r/-b/-p`; its direct children read `--vds-radius-inset` or `--vds-radius-flush`. Registered with `inherits: false` so it reaches exactly one level. Infrastructure — no component is migrated onto it yet.

  **core**

  - `*::-webkit-scrollbar-thumb` hardcoded `border-radius: 999px`, bypassing `--vds-radius-scrollbar-thumb`, which exists specifically to stop an 8px-thick thumb from rendering as a capsule. It now uses the token.
  - The `:focus-visible` ring reads `--vds-focus-ring-width` / `-offset` instead of `2px` literals.

## 0.4.2

### Patch Changes

- f2e0170: Define the missing `--vds-color-chart-{1..8}` primitives so data-viz tokens resolve to real colors.

  - The `-muted` / `-strong` chart variants in `colors/semantic/data-viz.css` referenced base `chart-{1..8}` primitives that were never declared anywhere, leaving every chart token invalid at computed-value time (guaranteed-invalid substitution).
  - Add the canonical primitive block: `chart-1/2/3/5/6` alias onto intent step-9 solids (so brand re-tinting propagates automatically), and `chart-4/7/8` carry literal OKLCH hues (violet / teal / yellow) with per-theme tuning.
  - Declared at `:where(:root, [data-theme], [data-brand])` plus a dark override so both the intent aliases and the literals re-resolve at nested theme/brand scopes.

- a2903fb: Fix `[data-brand]` primitive overrides being ignored on the root element.
  - Move the base primitive scales (neutral, intents, alphas) from the bare `@layer tokens` (an implicit sub-layer that CSS orders _after_ every named sub-layer) into a named `@layer tokens.base`, and declare `@layer tokens.base, tokens.brand;` up-front so base is ordered before brand.
  - This makes `[data-brand="…"]` overrides win over the base scales on the _same_ element regardless of specificity, so `<html data-brand="x">` now retints in light and dark — previously only wrapper elements picked up the brand.
  - Also fixes same-element mode combos like `<section data-brand="x" data-theme="dark">`, where the base `[data-theme="dark"]` block used to beat the brand's dark arm.
  - Add a build-free browser cascade test at `packages/tokens/test/brand-scope.html`.

## 0.4.1

### Patch Changes

- 4bfc69a: Fix radius token behavior in pill mode across the design system.
  - Keep the generic t-shirt radius scale finite in `data-radius="pill"` so raw `sm` and `md` no longer make cards, inputs, code blocks, editor blocks, or date cells fully rounded.
  - Add semantic radius aliases for button, action, input, segmented, code, color picker, editor, date picker, file upload, table, and navigation surfaces.
  - Make true action affordances fully rounded in pill mode, including buttons, toggles, pagination buttons, close buttons, input actions, tabs, and segmented controls.
  - Keep input-like fields rounded but finite in pill mode, with a stronger 16px radius instead of a full capsule.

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
