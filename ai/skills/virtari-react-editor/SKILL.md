---
name: virtari-react-editor
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-editor. Lexical rich-text editor with a composable core, optional productivity chrome, source modes and field integration."
---

# @virtari-packages/react-editor

Use the existing package and its composition API. Verify the installed version against this snapshot (0.4.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-editor`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use Editor or EditorField from the root export for assembled UI. Use EditorComposer plus EditorSurface from /core for custom composition; EditorParts is an alternate namespace for the assembled package parts. Load /styles, which includes editor tokens and imports the shared Virtari control styles listed at the top of Editor.css.
- Editor defaults to preset='pro'; EditorComposer defaults to 'core'. Feature overrides are merged through resolveEditorFeatures. The core preset already includes links, lists, code and history; it is not plain text.
- initialValue and initialValueFormat='json|html|markdown' initialize the Lexical state. This is not a controlled value/onValueChange contract. Capture changes with onChange and use editorRef for explicit document operations; keep the editor identity stable during ordinary typing.
- EditorComposer changeSerialization explicitly enables html, markdown or json in onChange and optionally debounces serialization. All three are false by default: onChange still includes text metrics, editorState, editor and tags, but callers must not expect populated serialization fields unless enabled.
- Use EditorField for a visible label plus description/error/counter association. A bare EditorSurface needs an accessible label or aria-labelledby. Its ref points to the editor stage wrapper; editorRef is the separate Lexical instance reference.
- mode/defaultMode/onModeChange control rich-text, markdown and HTML presentation. Source-mode change payloads contain the edited source in its matching field and json=null; do not assume every mode produces identical serialized output.
- readOnly updates Lexical editability. If using characterLimit, choose maxLength and charset deliberately; UTF-16 code units and UTF-8 bytes are not user-perceived grapheme counts.
- Callout (EditorCalloutNode, 'vds-callout', tone neutral|info|success|warning|danger), toggle (EditorToggleNode holding EditorToggleTitleNode and EditorToggleContentNode, 'vds-toggle' with open), mention (EditorMentionNode, 'vds-mention' with id, trigger and text) and kept block (EditorBlockNode, 'vds-block') are registered in every preset together with Lexical's MarkNode, so a stored document opens whatever tools are on. Callout and toggle are in the insert and slash menus; applyCallout(editor, tone) and applyToggle(editor) do the same from code. Mentions have no picker: insert one with $createEditorMentionNode(id, text, trigger).
- In a callout Enter ends it, Shift+Enter breaks the line, Enter at its very start pushes it down, and an empty callout or Backspace at its start turns it into a paragraph. In a toggle title Enter goes to the first line inside an open toggle or after a closed one, Mod+Enter folds it, and an empty last line inside steps out. The toggle button carries aria-expanded; in readOnly it still folds without changing the document.
- File, formula (math), table of contents (toc), tabs, steps and carousel are EditorBlockNode too. They are in the insert and slash menus and are filled in through a form that opens from the pencil on the block; insertBlock's kinds have the same names. A formula is LaTeX in block.text, set as MathML by KaTeX, which loads with the first formula; the slash menu also puts one inside a line. A chosen file or picture is kept in the document as a data URL, so give an address instead for anything large. Files and carousels need features.media. A block it does not know (an embed without an address, a block of a later release) is a quiet card with its name and text and is written back untouched. A Lexical node type with no registered class, such as a table in an editor without tables, is kept the same way on load and written back as it was stored in the json of onChange; call restoreUnknownEditorNodes on editorState.toJSON() when serializing by hand.
- vds-editor-media accepts optional caption, width (small|wide|full) and aspectRatio through $createEditorMediaNode(kind, src, alt, options) or node.setOptions. A node without them loads and exports exactly as before, with the description shown as the caption.
- HTML import and export share one vocabulary with the native editor: ul[data-type=checklist] > li[data-checked], aside[data-callout], details[open] > summary, span[data-color] and mark[data-color] (keys gray, red, yellow, green, blue, accent, primary, or a hex color in style), span[data-mention][data-trigger], span[data-comment], figure[data-width] > img + figcaption, [data-indent], div[data-embed][data-data], div[data-block], and one pre[data-language] of plain text. EditorComposer sets this up; a hand-made Lexical editor needs createEditor({ nodes: buildEditorNodes(features), html: buildEditorHtmlConfig() }).
- A color key is stored as its token in the text node's style, for example color: var(--vds-color-danger-text) or background-color: var(--vds-color-warning-bg-hover); EDITOR_TEXT_COLOR_VALUES and EDITOR_HIGHLIGHT_COLOR_VALUES hold the table. Use these values for swatches so a document reads in light and dark and on the phone.
- DEFAULT_MARKDOWN_TRANSFORMERS write a callout as a GitHub alert (> [!NOTE], [!TIP], [!WARNING], [!CAUTION], [!IMPORTANT]), a toggle as <details> with <summary>, and a kept block as an HTML comment, and read them back. A custom markdownTransformers list must include EDITOR_BLOCK_MARKDOWN_TRANSFORMERS before Lexical's quote transformer to keep that.
- How a document looks is one table for every Virtari editor, docs/editor-content.md: sizes, weights, line heights, the space above each block, markers, boxes and marks, as tokens. Editor.tokens.css holds them as --vds-editor-* (indent, marker-column, bullet-size, checkbox-size, quote-bar, line, table-border among them). Change the table and the tokens together and run node scripts/editor-look.mjs, which measures this editor against the others in a browser. Do not restyle content from an application: a document would then look different here than on a phone.

## Known limits and mistakes to avoid

- Top-level EditorProps inherits changeSerialization, but Editor currently does not forward it to EditorComposer. Use custom Composer composition for serialization options or explicitly serialize from editorState; do not document the top-level prop as working until fixed.
- EditorSurface accepts placeholderText but currently does not apply it. Give the contenteditable an explicit accessible label; placeholder text is not a label.
- HTML initialization calls DOMParser. Treat editor initialization and DOM-backed tools as browser interactions and verify the consumer's SSR/hydration boundary rather than claiming unconditional SSR support.
- The editor does not provide a native form value, required-field validation or a hidden input automatically. Serialize into application form state and implement submission/validation there.
- Comments are held in local component state and reported through onCommentsChange, without an initialComments or controlled comments prop. This is not persistent collaborative commenting.
- HTML import reads only text color, highlight, font family, font size and case from inline styles, each checked, and never a url(); media and link addresses go through the safe-url helpers. It is still format conversion, not a general untrusted-HTML sanitizer: validate stored content in the consuming application's rendering pipeline.
- Lexical leaves comment marks out of copy and paste, so a pasted passage has no thread. Exported HTML carries a thread as span[data-comment] on each piece of text; text color in exported HTML keeps its token in the inner style and a plain color on the wrapper.
- Lexical caches the style of the next character as textStyle and textFormat on elements, and the editor keeps an empty paragraph at the end of an editable document. Compare stored documents without those when checking that a document came back unchanged.
- Backspace at the start of a callout or toggle title makes it a paragraph first, as the native editor does; Lexical's own blocks, such as a quote, still join the block above.

Related package IDs: `react-fieldset`, `react-code`, `react-tabs`, `react-file-upload`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
