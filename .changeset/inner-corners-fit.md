---
"@virtari-packages/react-accordion": patch
"@virtari-packages/react-alert": patch
"@virtari-packages/react-button": patch
"@virtari-packages/react-card": patch
"@virtari-packages/react-carousel": patch
"@virtari-packages/react-checkbox": patch
"@virtari-packages/react-code": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-command": patch
"@virtari-packages/react-data-table": patch
"@virtari-packages/react-dialog": patch
"@virtari-packages/react-drawer": patch
"@virtari-packages/react-dropdown-menu": patch
"@virtari-packages/react-editor": patch
"@virtari-packages/react-fieldset": patch
"@virtari-packages/react-file-upload": patch
"@virtari-packages/react-flow": patch
"@virtari-packages/react-input": patch
"@virtari-packages/react-nav": patch
"@virtari-packages/react-popover": patch
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-stepper": patch
"@virtari-packages/react-table": patch
"@virtari-packages/react-timeline": patch
"@virtari-packages/react-toggle": patch
"@virtari-packages/react-yoopta-editor": patch
"@virtari-packages/tokens": patch
---

A card, option card, accordion, alert, code block, table, timeline or stepper card, drop zone or color picker inside another surface is no longer rounder than that surface allows. Its corner is the corner of the surface less its border and padding, in every radius mode. Surfaces publish that corner as `--vds-radius-fit`, which your own parts can read too. A button whose label wraps keeps the corner of the tallest button instead of growing into a large capsule. The `--vds-radius-color-picker-panel` token is no longer set by default, because the panel follows the picker; a value you set still wins.

An item in a select, combobox, dropdown menu, command list, navigation submenu or editor menu has the corner of its menu less the border and padding, whether it is hovered, active or selected. It used to stop at the navigation-item role, which left an 8px item in a 20px menu.
