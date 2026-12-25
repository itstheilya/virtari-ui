---
"@virtari-packages/primitives": patch
"@virtari-packages/react-flag": patch
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-yoopta-editor": patch
"@virtari-packages/react-carousel": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-data-table": patch
"@virtari-packages/react-editor": patch
"@virtari-packages/react-empty-state": patch
"@virtari-packages/react-flow": patch
"@virtari-packages/react-phone-input": patch
"@virtari-packages/react-select": patch
---

Installed source compiles in a strict TypeScript project that has no Node types and reports unused names, such as the default Vite React TypeScript project. The primitives declare the type of `process.env.NODE_ENV` themselves, the avatar image accepts an empty `crossOrigin`, and unused imports and names are gone. `pnpm registry:test` now typechecks every registry file with those compiler options.

Server rendering: `<Flag code>` and LanguagePicker render with `renderToString` and hydrate without a recoverable error. The server and the first client render show the placeholder, and the artwork of the flag loads after mount; a named flag such as `FlagIr` is still in the server HTML. A failed request for a flag keeps the placeholder instead of throwing. YooptaEditor no longer fails on the server with "DOMRect is not defined". TimeField and the date fields render the gap before AM/PM as one narrow no-break space on every runtime, so a field rendered by Node hydrates in the browser.

The React Native `charts` item installs `@types/d3-hierarchy` and `@types/d3-sankey`, so it passes strict TypeScript in an application.
