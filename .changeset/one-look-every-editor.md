---
"@virtari-packages/react-editor": minor
"@virtari-packages/tokens": minor
---

One editor for the web. `Editor` opens what every other Virtari editor wrote, draws it by one table of type, spacing and lines (`docs/editor-content.md`), and keeps text color, highlight, font, size, checklists, indent and comments from HTML. It has callouts and toggles, and now files, formulas, a table of contents, tabs, steps and carousels, which are filled in through a form. A formula is set as mathematics.

`react-yoopta-editor` is removed, with its `--vds-radius-yoopta-*` tokens. Its documents open in `Editor` after `saveDocument(openDocument(stored).value, "lexical")` from `native-editor-formats`.
