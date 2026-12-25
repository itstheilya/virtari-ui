---
"@virtari-packages/tokens": minor
"@virtari-packages/react-tabs": minor
"@virtari-packages/react-segmented-control": minor
"@virtari-packages/react-select": minor
"@virtari-packages/react-dropdown-menu": minor
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-button-group": patch
"@virtari-packages/react-tag-input": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-badge": patch
"@virtari-packages/react-flow": patch
"@virtari-packages/react-nav": patch
---

`data-radius="round"` and `"pill"` now make every one-line control a full capsule: buttons, fields, tabs, segmented controls, menu rows, calendar days. Text areas, cards, dialogs, checkboxes and keycaps keep a finite corner. A control that grows past one line stops at 24px.

Rows in `Select` and `DropdownMenu` lie 4px inside their panel in every mode, and like `Combobox` rows they take the panel's corner less that inset. New tokens: `--vds-radius-color-picker-swatch`, `--select-content-padding` (replaces `--select-content-padding-block`), `--dropdown-menu-radius` and `--dropdown-menu-padding`.
