---
"@virtari-packages/react-flag": minor
"@virtari-packages/utilities": minor
"@virtari-packages/react-phone-input": patch
"@virtari-packages/react-language-picker": patch
"@virtari-packages/react-editor": patch
"@virtari-packages/react-card": patch
"@virtari-packages/react-select": patch
"@virtari-packages/utils": patch
"@virtari-packages/charts-core": patch
---

Make installs lighter and pages faster on phones. `react-flag/dynamic` exports `<Flag code>` without the 271 named flags, and PhoneInput and LanguagePicker import it, so a bundler that cannot drop the named flags no longer puts 2 MB of artwork into their first bundle. The generated flags share one wrapper. `virtari-utilities-purge` (also `@virtari-packages/utilities/purge`) writes a stylesheet with only the `vds-u-*` classes an application names. The editor loads its code editor when a Markdown or HTML view first opens. Nested cards that mount together are measured together instead of forcing a layout for each card, and a Combobox finds each item's position from one map instead of searching the list once for every item. `utils` and `charts-core` declare that they have no side effects. A source install copies only the utils helpers a component imports, and every script entry of an installed component loads its styles.
