---
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-language-picker": patch
"@virtari-packages/react-chip": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-spinner": patch
"@virtari-packages/react-phone-input": patch
---

Parts that were drawn a second time are now the existing components. The calendar's arrows, month and year, and its Cancel and Change buttons are `Button`; the search of the language drawer is an `InputField`; the loading mark of Combobox is `Spinner`; and the icons in Combobox, the date and time fields and the phone field come from the icon set. The `--calendar-nav-*` variables are gone, because the arrows follow the button tokens. Select, Combobox, Chip and Spinner no longer repeat a fallback next to tokens that the base styles always define.
