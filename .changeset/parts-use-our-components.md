---
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-language-picker": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-phone-input": patch
"@virtari-packages/react-dropdown-menu": patch
"@virtari-packages/react-nav": patch
---

Parts that were drawn a second time are now the existing components. The calendar's arrows, month and year, and its Cancel and Change buttons are `Button`; the search of the language drawer is an `InputField`; the loading mark of Combobox is `Spinner`; the shortcut in a navigation item is `Kbd`; and the icons in Combobox, the date and time fields, the phone field and submenus come from the icon set. The `--calendar-nav-*` variables are gone, because the arrows follow the button tokens.
