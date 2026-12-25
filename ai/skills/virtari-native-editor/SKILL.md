---
name: virtari-native-editor
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-editor in a React Native or Expo app. A block editor made of native text inputs, with no outside dependency, that runs in Expo Go: headings, nested lists, to-dos, quotes, callouts, toggles, tables, code, images, your own blocks, marks with colors, mentions, comments, find and replace, block selection, and Markdown and HTML in and out."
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

- Choose this package when the app must run in Expo Go or without native code, when the document is blocks that people drag, select and turn into other blocks, or when it needs tables, toggles, callouts, code blocks, to-dos or your own blocks. Choose native-editor-rich, a separate install, when people expect one native rich text field with a selection that runs across paragraphs; it needs a development build. Both use the bar from native-editor-toolbar.
- The web editor is Lexical and needs a DOM, so this is a different editor with its own document, not a port. The value is plain JSON: { version: 1, blocks: [{ id, type, text, marks?, ... }] }. Every field beyond id, type and text is optional, so documents stored by earlier releases still load. Exchange documents with the web through Markdown or HTML.
- Editor is controlled with value and onValueChange, or keeps its own state from defaultValue. Start with createEditorValue(), fromMarkdown(text) or fromHTML(html). toMarkdown, toHTML, toPlainText and editorMetrics (text, characterCount, wordCount, isEmpty) read a value.
- Block types: paragraph, h1 to h6, bullet, number, check, quote, callout (tone), toggle (collapsed), code (language), divider, table, image (src, caption, width small, wide or full, aspectRatio) and embed (kind, data). Text blocks take indent 0 to 5 and align start, center, end, justify, left or right. Start and end follow the reading direction.
- Marks are ranges { type, start, end } into a block's or table cell's text: bold, italic, underline, strike, code, link (href), color and highlight (color), mention (id, trigger) and comment (id). A color is a key (gray, red, yellow, green, blue, accent, primary) that each theme draws with its own role, or a hex value read from pasted HTML.
- A document may come from a later release. A block type or mark this release does not know is kept exactly as it is: the block is shown as a note, can be moved or removed but not edited, and goes through JSON, HTML (data-block) and Markdown (a comment) whole. isUnknownBlock tells such a block.
- Lists nest by indent. Numbers restart per level and are written 1., a., i.; bullets change shape per level. Tab and Shift+Tab on a hardware keyboard, or the indent tools, move an item. A toggle owns the blocks after it that are indented deeper, and hides them when collapsed.
- Tables: the Table tool in the bar adds and removes rows and columns, moves them, and turns the header row on or off for the cell that has the caret. The table scrolls sideways when its columns do not fit, and the keyboard's Next key moves to the next cell and adds a row after the last one.
- mentions takes sources of { trigger, onSearch }. Typing the trigger character and letters calls onSearch, which may be async; the answers are offered in the bar. A chosen name is stored as a mention mark with the item's id and is deleted as one unit.
- comments is a list of { id, resolved? } threads; a range with an open thread is painted. With onCommentsChange the bar offers a comment tool that marks the selection and adds a thread. The editor stores no comment text: keep the conversation in your own data by id. onCommentPress reports a pressed range in a read-only document.
- renderBlock is a map from kind to { render, label?, icon?, create? }. Each draws an embed block from block.data and may call update to change it. One with a label is offered in the block list and the slash list.
- Typing: Enter splits a block and leaves an empty list item, quote or callout; Backspace at the start first turns the block into a paragraph or outdents it, then joins it to the one above. '# ' to '###### ', '- ', '1. ', '[] ', '> ', three backticks and '---' change the block; **bold**, _italic_, `code` and ~~strike~~ become marks; an address followed by a space becomes a link. markdownShortcuts, autoLinks and slashMenu turn these off.
- Paste of several lines, Markdown or HTML becomes blocks. HTML is read by the package's own tokenizer: scripts, styles, event handlers and links that are not http, https, mailto or tel are dropped, and nothing is ever run.
- Hardware keyboard: Cmd or Ctrl with B, I, U, E, K, Z, Shift+Z, Y, F, [ and ]; with Shift and S for strike, 7, 8, 9 for lists, B for quote; with Alt and 0 to 6 for paragraph and headings.
- tools chooses the features: blocks, bold, italic, underline, strike, code, link, color, highlight, align, indent, comment, history, find, select. A tool that is left out is also off for shortcuts and is stripped from pasted text. blockTypes limits and orders the block list. A comment box is tools={["bold", "italic", "link"]} with maxLength and statusBar.
- toolbarPlacement is auto by default: on the keyboard in a compact window, above the document in a wider one. keyboard and top force one. toolbar={false} removes the bar; the ref still gives every action.
- Give scroll with a height or flex: 1 for an editor that scrolls itself, or pass scrollRef for the scroll view it sits in. The editor then keeps the caret above the keyboard and the bar, and scrolls while a dragged block is near the top or bottom edge.
- Every block has a grip. Dragging reorders; a tap or long press starts block selection, where more blocks are tapped and the bar offers move up, move down, duplicate, turn into, copy and delete. The grip also has Move up and Move down actions for screen readers. draggableBlocks={false} hides the grips.
- The find tool, or openFind on the ref, opens find and replace above the document, with match case, previous, next, replace and replace all. It searches table cells too.
- statusBar shows words and characters. With maxLength it shows the count against the limit, and typing or pasting beyond the limit is not accepted.
- Images need onRequestImage: open your picker and upload there, then resolve with { src, alt, aspectRatio }. The caption is edited under the image, and a button on the image sets its width and description. The editor has no picker or upload of its own.
- readOnly renders the document as selectable text with real headings, pressable links and toggles that open, and no inputs. variant="plain" has no frame and keeps the text to a readable width on a tablet; variant="field" follows the surrounding Field.
- Undo covers typing, marks, block changes, moves, tables, paste and replace, up to 100 steps, and puts the caret back. Typing within one second in one block is one step.
- Markdown writes what Markdown has (headings, nested lists, to-dos, quotes, code, tables, images, links) and inline HTML for the rest: <u>, <mark>, <span data-color>, <p align>, <details> for toggles, GitHub alerts for callouts and an HTML comment for embeds. fromMarkdown reads all of these back.
- The ref gives focus, blur, undo, redo, toggleMark, setColor, setBlockType, setAlignment, indent, outdent, insertBlocks, editTable, selectBlocks, openFind, closeFind, getValue, toMarkdown and toHTML. labels translates every built-in word.

## Known limits and mistakes to avoid

- A selection lives inside one block or one table cell. Text cannot be selected across blocks; use block selection to act on several blocks. When that is not enough, use native-editor-rich.
- There is no subscript or superscript: nested text in React Native cannot shift its baseline the same way on both platforms. Font family and font size per range are not offered either. Table cells hold one line of marked text each, with no merged cells and no blocks inside.
- Only the web build was run and looked at, in a browser at phone and tablet sizes, in light, dark, liquid glass and right-to-left. On iOS and Android the same logic is covered by tests only. Not seen on a device: the caret after a split or merge, the caret staying above the keyboard, scrolling while dragging, the Next key in tables and hardware keyboard shortcuts.
- On Android, joining blocks with Backspace relies on the key event React Native reports for the on-screen keyboard. For a keyboard that reports none, backspaceGuard opens each block with an invisible character (U+2060). It is kept out of the value, offsets and exports, but the keyboard then no longer capitalizes the first letter of a block, and text copied from the very start of a block may carry it.
- When the document refuses a change that the input already shows (Enter, a Tab character, text beyond maxLength), the editor nudges the input's text style so the native side takes the document's text again. This works in tests and on web and has not been seen on a device.
- On web a textarea cannot hold mixed styles, so styled text is laid over a transparent textarea and must keep its widths: while editing on web, bold is drawn as a heavier stroke, italic as a dotted underline and inline code keeps the body typeface. Read-only text and native show true bold, italic and monospace.
- A text change is worked out by comparing the text before and after with the caret, so when the same character repeats around an edit made by autocorrect a mark's edge can land one character off.
- The line the caret is on is estimated from the block's position and the caret's share of the text, since React Native does not report caret coordinates. In a very long block the scroll position can be off by a line or two.
- React Native has no clipboard, so copy in block selection opens the share sheet on iOS and Android with the Markdown. Give onCopyBlocks to write to a clipboard module of your own.
- Code blocks and tables are loaded the first time a document has one, so the highlighter in native-code is not evaluated for documents without code. This is a deferred require, not a separate download.
- Measured in the test renderer with 300 blocks: a keystroke draws 1 of 300 inputs, about 13 ms of React work. Enter in the middle of a numbered list redraws the items after it. A document of many thousands of blocks is not virtualized; give scroll and a height and split very long documents.
- Colors written to HTML and Markdown are fixed export values for each key, since a file has no theme. On screen the key always follows the theme.
- Do not build native-yoopta-editor on top of this. Yoopta is a second DOM editor on the web; on native this package is the block editor.

Related package IDs: `native-editor-toolbar`, `native-editor-rich`, `native-code`, `native-fieldset`, `native-textarea`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
