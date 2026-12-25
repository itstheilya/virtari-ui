---
name: virtari-native-editor-document
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-editor-document in a React Native or Expo app. The document every Virtari editor can open, as plain TypeScript with no React and no react-native: its types, the functions that change it, and HTML and Markdown in and out. For a converter, a server or a reader that must not load the editor."
---

# @virtari-packages/native-editor-document

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-editor-document`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-editor-document`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use it wherever a document is read, written or changed without showing the editor: a server that turns stored documents into HTML, a converter, a search index, a test. An app that shows the editor imports the same names from native-editor, which re-exports them.
- EditorValue is { version: 1, blocks }. Every field added after the first release is optional, so an old document loads unchanged. createEditorValue and createBlock make new ones.
- fromHTML and toHTML, fromMarkdown and toMarkdown read and write the tags and attributes the web editors share. toPlainText gives the text alone.
- The functions that change a document return a new value and leave the old one alone: marks (addMark, removeMark, toggleMark, clearMarks, changeText), blocks (splitBlock, mergeBlocks, setBlockType, indentBlock, moveBlocks, duplicateBlocks, removeBlocks) and tables (createTable, editTable, tableLayout).
- isSafeLinkUrl and safeImageSource decide which addresses may be kept. Every reader in this package uses them, also for addresses inside a block carried as JSON.
- readColor turns a color from CSS or a document into a key or #rrggbb. What a key looks like in a theme is decided in native-editor (textColor, highlightColor).

## Known limits and mistakes to avoid

- It has no theme and draws nothing. Colors here are keys or hex values, never the ink of a theme.
- block.source and mark.source hold what a web document said that the model has no field for. Keep them when you copy or store a value, or saving in the web format writes a new document.

Related package IDs: `native-editor`, `native-editor-formats`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
