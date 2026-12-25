# What changed since 0.1

Compared with release 0.1.9. The source of 0.1.0 to 0.1.8 is close enough to 0.1.9 that the same list applies. No registry item, exported component, documented prop, token file or utility class was removed.

## Needs a change in the project

| Change | Find it | Do |
| --- | --- | --- |
| `bordered` and `elevated` are not in the tokens any more | `data-surface-style`, or `dataset.surfaceStyle` in scripts | install each mode: `virtari add surface-bordered`, `virtari add surface-elevated` |
| The ink on a solid accent is dark, not white | an accent fill with white text | `--vds-color-on-accent` for the text |
| Accent is lime and too light for text or thin lines on a light page | `--vds-color-accent-9` or an accent fill role used as text, icon or border color | `--vds-color-accent-text`, `--vds-color-icon-accent` or `--vds-color-border-accent-strong` |
| Chart colors 2 to 8 are fixed hues in a new order, and no longer equal success, warning and danger | a chart color that carries a meaning, such as chart 2 for "paid" | `--vds-color-chart-positive`, `--vds-color-chart-negative`, `--vds-color-chart-neutral`, or a status role |
| Popover and dropdown share one layer: the popover moved from 1600 to 1500 | application layers placed between the two by number | the `--vds-z-*` roles, without arithmetic |
| Many keyframes were removed, among them those of the dialog, toast, tooltip and check mark | `animation` in application CSS with a Virtari name | the spring and duration tokens with the application's own keyframes |
| Inter and JetBrains Mono are not loaded or named any more | `Inter` or `JetBrains Mono` in application CSS that counted on Virtari loading them | use `--vds-font-sans` and `--vds-font-mono`, or load the font in the application |
| A few private component variables were removed: the tabs indicator's transition variables, the tooltip's inline offset, the drawer's opening curve | overrides of those names | delete the override |

## Changes that show, and need a look

- **Colors.** Primary is violet, hue 292, instead of blue, hue 265. Grays take the same hue. Page and container backgrounds are plain grays and no longer mix in primary.
- **Fonts.** Latin text is Geist and code is Geist Mono, instead of Inter and JetBrains Mono. Latin letters in mixed text used to be Vazirmatn. Persian stays on Vazirmatn. Arabic is Readex Pro, where the page or an element has `lang="ar"`. Letters differ in width, so look at tight buttons, tabs and table columns. To keep the old look, set `--vds-font-sans` on `:root` and load the font in the application. A Content Security Policy needs no change; the fonts still come from Google Fonts.
- **Fields.** The fill of fields and of hovered rows is a transparent gray instead of a solid one, so it follows what is behind it. A field on a colored band looks different.
- **Borders and shadows.** Borders in bordered mode are softer. Overlays have a shadow in every mode, and shadows are stronger in dark.
- **Focus.** Fields show a solid outline together with the halo. An application that removed or replaced the halo now has two rings; delete its rule.
- **Text.** Disabled text and dark secondary text are more readable. Icons with a status color use the darker step.
- **Motion.** Movement runs on springs. `data-motion="none"` on `<html>` turns animation off, for tests as well.

## Changes in behavior

- **Toast.** A toast with an action stays at least 10 seconds and an error at least 8, unless its `duration` is set. Tests that wait 4 seconds for them fail.
- **Tabs.** The indicator can be dragged. `draggableIndicator={false}` turns that off where a drag already means something else.
- **Carousel and marquee.** Autoplay shows a pause button. Translate it with `pauseLabel` and `playLabel` on the carousel, and `marqueePauseLabel` and `marqueePlayLabel` on `ScrollArea`.
- **Command.** Results are ranked by where they match, so their order differs. A `filter` prop still replaces the ranking.
- **Dialog and drawer.** Without a trigger, closing returns focus to the element that had it before. Remove a hand-written focus return if it now fights with this.
- **Required checkbox, switch and radio group.** A failed native validation moves focus to the visible control.
- **One-time code.** Each slot sits inside a cell element, so a selector or test that expects slots as direct children fails.
- **Editor.** Pasted and imported HTML keeps text color, highlight, font family, font size and case from inline styles, and checklists, indent and comments; before, it dropped them. Exported HTML writes a code block as plain text in one `pre`, without highlighting spans or `<br>`, and adds `data-indent`, `data-type="checklist"`, `data-checked`, `data-color` and `data-comment`. The default Markdown transformers read `> [!NOTE]` as a callout and `<details>` as a toggle, where they were a quote and plain text. A stored document with a node the editor has no class for opens with that node as a card, where it threw. The insert and slash menus have Callout and Toggle. Tests that compare exported HTML or Markdown need a look.
- **Block editor (Yoopta).** A level three heading whose `props.vds.type` is `h4` to `h6` is drawn as that level, and text shows `sub`, `sup`, font, size, case and comment props that a document from another Virtari editor carries.

## New files

The installed source has `THIRD_PARTY_NOTICES.md` next to `LICENSE`. It names the authors of the icons (Tabler Icons), flags and motion. Keep it in the repository.

## Can be removed now

- `@types/node`, or a `process` declaration, that was added only so the Virtari source compiles.
- Relaxed `noUnusedLocals` and `noUnusedParameters` that were needed only for the Virtari target.
- Hand-written translations of labels that had no prop: `incrementLabel` and `decrementLabel` on `NumberInput`, `browseLabel`, `emptyLabel` and `filesLabel` on `FileUploadInput`, `pageLabel` on `PaginationPages`, `completeLabel` and `errorLabel` on `Stepper`.

## New, and optional

Charts, shaders, theme switches, the glass and liquid glass modes, and submenus in `DropdownMenu`. None of them is part of a migration. Install one when a screen needs it.

## Only for projects installed from `main` between releases

`enableLiquidGlass` and `useLiquidGlass` moved from the utils to the liquid glass mode: import them from `<target>/surfaces/liquid-glass/effect`. `enableLiquidGlass(root)` takes no options now.
