# Shared editor documents

Documents the editors really wrote. The tests of both editors read them, so a change in one editor that breaks another's documents fails a test.

| Folder | What it holds |
| --- | --- |
| `native/` | `full.json`: one of everything the native editor's document can hold. `full.md`: the same as Markdown. |
| `lexical/` | Lexical JSON as react-editor returned it. `full.json` is `native/full.json` after a trip through the web editor, `typed.json` was made from HTML in the web editor, `web-blocks.json` holds the web editor's own nodes. |
| `yoopta/` | Yoopta JSON as the block editor Virtari had before returned it. Nothing writes it any more; it must keep opening. `starter.json` is the starter content, `plugins.json` has the default block of every plugin in `plugins.ts`, `full.json` is `native/full.json` after a trip through Yoopta. |
| `html/` | HTML each editor writes for the documents above. `react-editor-losses.html` has what earlier versions of the web editor dropped. |
| `old/` | Documents and HTML written by the releases before the editors were brought together. |

Rules:

- A file in `old/` is never changed. Every editor must open it with nothing lost.
- A new node, block or field gets a document here, written by the editor that owns it, not by hand.
- Ids in `yoopta/plugins.json` and `html/yoopta.html` are made by Yoopta and differ on every run. Tests must not depend on them.

The files of `native/`, `lexical/`, `yoopta/` and `html/` come from the editors' own code run in Chromium: `toLexical` and `toYoopta` of native-editor-formats write a document, the web editor loads it and what it returns is saved. Who reads them: `native/packages/native-editor-formats/test`, `native/packages/native-editor/test/carry.test.ts` the tests of the web editors, and `tests/every-editor.browser.test.mjs`, which opens every document in both editors.
