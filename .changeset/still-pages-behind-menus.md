---
"@virtari-packages/primitives": minor
"@virtari-packages/react-badge": patch
"@virtari-packages/react-button": patch
"@virtari-packages/react-button-group": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-command": patch
"@virtari-packages/react-copy-button": patch
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-dropdown-menu": patch
"@virtari-packages/react-editor": patch
"@virtari-packages/react-flag": patch
"@virtari-packages/react-language-picker": patch
"@virtari-packages/react-phone-input": patch
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-tabs": patch
---

Opening a menu, a select, a popover or a dialog no longer moves the page. A scrollbar that takes room now stays while the page behind is held still; hiding it shifted right-to-left pages that have it on the left. A panel is placed by the resting size of its trigger, so it no longer shifts as a pressed button springs back, and closing it does not scroll the page.

A select list is as wide as its longest option, never narrower than its trigger, so labels no longer run under shortcuts in the editor's block menu. The editor's menus are opaque in every surface mode. Labels of buttons, tabs, badges and segments wrap between words and never inside one. A popover beside its trigger goes below it when neither side has room, as on a phone.

Pressing the trigger of an open country list, date picker, date range picker or time field closes it. Before, the press closed it and the click opened it again. Lists of options no longer scroll sideways. The first opening of a long country list no longer holds the page while each flag loads.
