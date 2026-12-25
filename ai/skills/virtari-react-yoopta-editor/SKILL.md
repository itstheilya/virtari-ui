---
name: virtari-react-yoopta-editor
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-yoopta-editor. Yoopta block editor with Virtari chrome and plugins, distinct document state and extension exports."
---

# @virtari-packages/react-yoopta-editor

Use the existing package and its composition API. Verify the installed version against this snapshot (0.4.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-yoopta-editor`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use YooptaEditor with a YooptaContentValue and onChange(value, options). The document is a keyed block object, not Lexical JSON, HTML, Markdown or an array of strings. STARTER_CONTENT is a full playground document; omitting value creates an empty paragraph.
- The wrapper creates one engine instance and preserves identity when a parent echoes the current document. A different external document is applied without saving history and remounts the block view; undefined after initialization retains current content, while an empty object replaces it with an empty paragraph.
- readOnly is applied to the existing editor instance on rerender. autoFocus, placeholder, onPathChange and editorRef (the Yoopta editor instance, to read getEditorValue() without waiting for a change) are explicit wrapper props; className/style apply to the outer container.
- Load the package /styles entry for Virtari chrome and tokens. The editor imports KaTeX CSS as a module side effect; the consuming bundler must handle CSS imports.
- YOOPTA_PLUGINS, YOOPTA_MARKS, createYooptaEditor, Blocks, Elements, Marks and Paths are public extension building blocks. For custom plugins or upload handlers, compose the underlying Yoopta editor using these exports; the assembled wrapper does not expose a plugins or upload prop.
- Keep external updates intentional and preserve selection while persisting ordinary edits. Serialize application form state explicitly; the wrapper has no native input name or automatic form submission value.
- A document written by another Virtari editor carries what Yoopta has no element for in props.vds of a block's element and as plain props of a text leaf. The editor keeps all of it and hands it back unchanged. It shows a HeadingThree whose props.vds.type is h4, h5 or h6 at that level, a Paragraph whose props.vds.block holds another editor's block as a named quiet card, and the leaf props sub, sup, fontFamily, fontSize, textTransform and comments (an array of thread ids) as marks. YOOPTA_MARKS and YOOPTA_PLUGINS include these renderers; a custom editor must use them to show such documents the same way.
- How a document looks is docs/editor-content.md, shared with react-editor and the React Native editors. Each block is wrapped by renderBlockFrame in div.vds-yoopta-editor__block, which carries data-kind (paragraph, h1 to h6, bullet, number, check, quote, callout, toggle, code, table, card and so on), data-gap (the step of the spacing scale above it), data-level and, for a callout, data-tone; YooptaEditor.css draws from those. TableCellElement draws merges, header, fill and alignment of a cell, and CodeElement gives the pre its data-language. Run node scripts/editor-look.mjs after a change to the style sheet.

## Known limits and mistakes to avoid

- Built-in image, video and file handlers create browser object URLs. These are previews, not uploaded or durable assets; persisting the document does not preserve their contents after the browser session. No remote storage service is implemented.
- The wrapper does not accept arbitrary HTML/ARIA attributes, dir, an editor ref or a label prop. Do not invent these props; accessible labeling or deeper locale/direction integration requires supported underlying-engine composition or a wrapper improvement.
- The mounted editor has an internal 100-pixel bottom padding. Outer style changes do not necessarily control the internal content padding.
- Deep comparison of external values uses JSON.stringify; large documents incur serialization work. Avoid constructing unrelated external document values on every parent render.
- DOM selection, portals, uploads and block layout are browser behaviors. Verify client initialization and hydration in the target framework; the wrapper provides no SSR-specific adapter.
- This package and react-editor use different engines and document formats, and neither reads the other's JSON. A document moves between them through the format converters of the native editor packages, not through a prop of either component.
- The marks for sub, sup, font family, font size, case and comments have no toolbar control and no shortcut: they show and keep what a document carries. Stored font values are checked before they are applied as a style; a value that fails the check is kept in the document and not shown.

Related package IDs: `react-editor`, `react-file-upload`, `react-popover`, `react-tabs`, `react-tooltip`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
