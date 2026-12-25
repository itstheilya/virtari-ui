---
"@virtari-packages/react-code": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-data-table": patch
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-editor": patch
"@virtari-packages/react-file-upload": patch
"@virtari-packages/react-input": patch
"@virtari-packages/react-language-picker": patch
"@virtari-packages/react-number-input": patch
"@virtari-packages/react-otp-input": patch
"@virtari-packages/react-phone-input": patch
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-scroll-area": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-slider": patch
"@virtari-packages/react-switch": patch
"@virtari-packages/react-tag-input": patch
"@virtari-packages/react-textarea": patch
"@virtari-packages/react-toggle": patch
"@virtari-packages/react-yoopta-editor": patch
"@virtari-packages/surface-elevated": patch
"@virtari-packages/surface-liquid-glass": patch
"@virtari-packages/tokens": minor
---

The thick violet outline and its glow are gone from everything someone types in.

- A focused text field turns its own 1px edge to ink, in the gray of the page. The brand color stays in the caret. New roles: `--vds-field-focus-border`, `--vds-field-focus-border-error` and `--vds-field-focus-shadow`. `--vds-color-border-input-focus` is now `neutral-11`; it was `primary-9`.
- `Editor`, `YooptaEditor` and `CodeEditor` draw no frame while they are edited, because the caret marks the place. Forced colors still outline them.
- Buttons, tabs, cards, checkboxes and select triggers keep one clean 2px ring for the keyboard, without the glow around it. An open select shows the same edge as a focused field.
- The active part of a date or time field is tinted like selected text instead of filled with the primary color.
- `YooptaEditor`: text and the bar of a quote no longer touch the edge of their block, items of a numbered list count up, and to-do items line up with the text.
- Removed: `--select-trigger-focus-alpha`, `--combobox-trigger-focus-alpha`, `--date-field-focus-alpha` and their `-soft-alpha` partners. Use the `-focus-border-color` tokens; date fields also have `--date-field-focus-shadow`.
