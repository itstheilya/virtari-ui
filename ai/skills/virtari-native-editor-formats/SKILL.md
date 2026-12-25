---
name: virtari-native-editor-formats
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-editor-formats in a React Native or Expo app. Opens and saves documents that were not made on a phone: Lexical JSON of the web editor (react-editor) and Yoopta JSON of the block editor Virtari had on the web before to the native editor's document and back with nothing lost, plus one door that tells which format a stored document is in. Plain TypeScript that stands on native-editor-document alone: no React, no react-native and none of the editor's components come with it, so a server can run it."
---

# @virtari-packages/native-editor-formats

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-editor-formats`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-editor-formats`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use it when one server stores documents that both the web editor and the native editor open. openDocument(stored) takes whatever was stored (an object or text) and returns { value, format }; edit value with Editor from native-editor; saveDocument(value, format) gives back the same format: an object for native, lexical and yoopta, text for html, markdown and text. Store the format beside the document, or let detectFormat(stored) tell it again.
- A document of the removed react-yoopta-editor opens in react-editor through this package: saveDocument(openDocument(stored).value, "lexical"). It runs on a server or in a browser, once per document.
- fromLexical, toLexical, fromYoopta and toYoopta are the same conversions one format at a time. They take an object or its JSON text. detectFormat tells native JSON, Lexical, Yoopta, HTML, Markdown and plain text from the shape alone.
- A web document that was not edited is saved exactly as it was stored, key for key, apart from ids the web editor generates itself. When one block is edited, only the node of that block changes. Node types, props and node state this package does not know stay where they were; a block it cannot show appears in the editor as a note that can be moved or removed but not edited.
- How it is kept: a block read from a web document carries the node it came from in block.source, only where the block alone could not write that node again. Keep source when you store or copy native values between open and save. A native value with no source is written new.
- A native document saved as Lexical uses only node types react-editor registers: paragraph, heading, quote, list, listitem, code, link, mark, table, horizontalrule, vds-editor-media, vds-callout, vds-toggle, vds-mention and vds-block. For another Lexical editor pass toLexical(value, { nodes: [...] }) or saveDocument(value, "lexical", { nodes }): a block with no node among them is written as a paragraph of its text. LEXICAL_NODES lists the default.
- Marks in Lexical: formats are the text node's format bits, colors, font, size and case are its style, comments are @lexical/mark MarkNode ids (every id where two overlap), a mention is one vds-mention node. A color key is written as the token react-editor uses (var(--vds-color-danger-text) for red text, the -bg-hover token for a highlight) and read back to the key; the hex values the native exporter writes are read back to keys too.
- What a web format has no node for still makes the trip. In Lexical, file, formula, contents, tabs, steps, slides and an embed without an address are vds-block nodes that hold the native block; indent, a video poster and alignment on media ride in the node's state ($.vds). In Yoopta, h4 to h6 are HeadingThree with the real level in props.vds, sub, sup, font, size, case and comment ids are leaf props, and a block with no plugin is a Paragraph of its text with the block in props.vds. Both editors open these without error and hand them back.
- Every address is checked on the way in and on the way out with isSafeLinkUrl and safeImageSource of native-editor-document, wherever it sits, including inside carried nodes. Malformed, cut off, deeply nested or huge input never throws: what cannot be read opens as an empty document or as the blocks that could be read.

## Known limits and mistakes to avoid

- Yoopta shows what it has no element for in a plainer form: h4 to h6 as a third-level heading, sub, sup, font, size, case and comments as plain text, a carried block as a paragraph of its text. Nothing is lost, and the native editor shows it in full again.
- When a block is edited, its node is written new: props of that node the block model does not hold are kept on the node itself, on its text and on the elements of each tab, step and slide.
- Lexical counts a numbered list that directly follows another numbered list as one list. To keep two apart the second is written with its own start.
- Do not run a value through a function that drops unknown fields between openDocument and saveDocument: without block.source and mark.source the document is still saved, but as a new one, without the web editor's own props.
- Checked by tests against documents the real editors wrote (editor-documents/ at the repository root) and by loading the output into react-editor in Chromium. Not run on a device.

Related package IDs: `native-editor-document`, `native-editor`, `native-editor-toolbar`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
