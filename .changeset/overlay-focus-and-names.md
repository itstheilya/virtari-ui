---
"@virtari-packages/primitives": patch
"@virtari-packages/react-dialog": patch
"@virtari-packages/react-drawer": patch
"@virtari-packages/react-popover": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-data-table": patch
"@virtari-packages/react-alert": patch
---

A controlled Dialog or Drawer without a Trigger returns focus on close to the element that had it on open, instead of dropping it to the page.

Select and Combobox listboxes, and Popover, Combobox and date picker popups, take the accessible name of the control that opens them. A consumer `aria-label` or `aria-labelledby` still wins.

An Alert that closes while the keyboard is on a control inside it moves focus to the next control. A Popover placed beside its trigger no longer runs off a narrow screen.
