---
name: virtari-native-editor
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-editor in a React Native or Expo app. A block editor made of native text inputs: paragraphs, headings, lists, to-dos, quotes, code, dividers and images, inline marks stored as ranges, a formatting bar above the keyboard, and Markdown in and out."
---

# @virtari-packages/native-editor

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-editor`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-editor`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-editor`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- The web editor is Lexical and needs a DOM, so this is a different editor with its own document, not a port. The value is plain JSON: { version: 1, blocks: [{ id, type, text, marks?, checked?, language?, src?, aspectRatio? }] }. It is not Lexical JSON and not Yoopta's format; exchange documents with the web through Markdown.
- Editor is controlled with value and onValueChange, or keeps its own state from defaultValue. Start with createEditorValue() for an empty document or fromMarkdown(text). toMarkdown(value), toPlainText(value) and editorMetrics(value) (text, characterCount, wordCount, isEmpty) read it.
- Block types: paragraph, h1, h2, h3, bullet, number, check, quote, code, divider, image. Marks are { type: bold | italic | strike | code | link, start, end, href? } with offsets into the block's text. Code blocks hold no marks.
- Each text block is its own multiline text input, so the system keyboard, selection handles, autocorrect and dictation behave as in any field. Enter splits the block, Enter in an empty list item, to-do or quote turns it into a paragraph, Enter twice at the end of a code block leaves it, and Backspace at the start first turns the block into a paragraph and then joins it to the one above. Pasted text with line breaks becomes one block per line.
- While a block has focus a bar sits above the keyboard: a block button, bold, italic, strikethrough, inline code, link, undo, redo and hide keyboard. With a selection a mark button toggles it; with a caret it arms the mark for what is typed next. The link button opens an address field in the bar.
- Typing / in an empty block turns the bar into a list of block types, filtered by what follows the slash. This replaces the web's floating slash menu, which the keyboard would cover on a phone. slashMenu={false} turns it off.
- At the start of a paragraph, '# ', '## ', '### ', '- ', '1. ', '[] ', '> ', three backticks and '---' change the block type. markdownShortcuts={false} turns this off.
- Every block has a grip at its start. Dragging it lifts the block, the others make room, and dropping commits the new order. The grip also has Move up and Move down actions for screen readers. draggableBlocks={false} hides the grips.
- Images need onRequestImage: open your picker and upload there, then resolve with { src, alt, aspectRatio }. Without it the bar does not offer images. The editor has no picker or upload of its own.
- readOnly renders the document as text with real headings and pressable links. onLinkPress receives the address; by default it opens with Linking. headingLevel (default 2) is the level a Heading 1 is announced at.
- variant="field" (the default) draws an input frame and follows the surrounding Field's label, hint, disabled, read-only and invalid state. variant="plain" has no chrome, for a full-screen document.
- The ref gives focus, blur, undo, redo, toggleMark, setBlockType, getValue and toMarkdown. labels translates every built-in word, including block and mark names. blockTypes limits what the bar offers.
- Code blocks are CodeEditor from native-code, highlighted by block.language.

## Known limits and mistakes to avoid

- There are no tables, nested or indented lists, text or background colors, font size or family, alignment, comments, mentions, embeds, HTML source mode or HTML output. Markdown with those features is read as paragraph text or flattened: headings below level three become level three and nested lists become flat.
- A selection lives inside one block. Text cannot be selected across blocks, and a mark, cut or paste applies to one block at a time.
- On iOS and Android marks are drawn by passing styled text as children of the text input. On web a browser textarea cannot hold mixed styles, so the styled text is laid over a transparent textarea and must keep the textarea's exact widths: while editing on web, bold is drawn as a heavier stroke, italic as a dotted underline and inline code keeps the body typeface. Read-only text and native show true bold, italic and monospace.
- Typing, splitting, merging, marks, links, the slash list, undo and block dragging were run in a browser with real key and touch input. On iOS and Android the same logic is covered by unit tests only: caret placement after a split or merge, selection behavior of styled text inside a native input, and Backspace detection on Android soft keyboards have not been seen on a device.
- The text change is worked out by comparing the text before and after, so when the same character repeats around the caret a mark's edge can land one character off.
- Undo is the editor's own history of up to 100 steps; typing within one second in the same block is one step. It is separate from the system's shake or keyboard undo, which acts inside a single input.
- The bar is drawn in the app's overlay layer at the bottom of the screen or on top of the keyboard. The editor does not scroll itself into view or add space for the bar: put it in a keyboard-aware scroll view.
- A dragged block does not scroll the page when it reaches the edge of the screen. For a long document, use the Move up and Move down actions or cut and paste.
- After a block is dropped, its offset is cleared from JavaScript in the frame the new order renders. On web this is seamless; on a device a one-frame jump is possible and has not been checked.
- Image blocks show the image at full width with the given or measured aspect ratio. There is no caption editing, resizing or cropping; block.text is the description read by screen readers.
- Do not build native-yoopta-editor on top of this. Yoopta is a second DOM editor on the web; on native this package is the one block editor.

Related package IDs: `native-code`, `native-fieldset`, `native-textarea`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
