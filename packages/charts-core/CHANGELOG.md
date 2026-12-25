# @virtari-packages/charts-core

## 0.1.0

### Minor Changes

- 4ec22f1: Add the Virtari charts pack: 19 charts on Recharts with one shared look, legend, tooltip, card, table view and motion, plus `charts-core`, the types, formats, springs and geometry that the React Native charts share.

  The categorical chart colors change. `--vds-color-chart-2` to `--vds-color-chart-8` are now fixed hues in an order that stays apart for color-blind readers, and no longer reuse the success, warning and danger colors. New tokens: `--vds-color-chart-scale-0` to `-5`, `--vds-color-chart-positive`, `-negative`, `-neutral`, `-grid` and `-track`.

### Patch Changes

- 74ba436: Make installs lighter and pages faster on phones. `react-flag/dynamic` exports `<Flag code>` without the 271 named flags, and PhoneInput and LanguagePicker import it, so a bundler that cannot drop the named flags no longer puts 2 MB of artwork into their first bundle. The generated flags share one wrapper. `virtari-utilities-purge` (also `@virtari-packages/utilities/purge`) writes a stylesheet with only the `vds-u-*` classes an application names. The editor loads its code editor when a Markdown or HTML view first opens. Nested cards that mount together are measured together instead of forcing a layout for each card, and a Combobox finds each item's position from one map instead of searching the list once for every item. `utils` and `charts-core` declare that they have no side effects. A source install copies only the utils helpers a component imports, and every script entry of an installed component loads its styles.
