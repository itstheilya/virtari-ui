---
"@virtari-packages/react-tabs": minor
"@virtari-packages/react-header": minor
"@virtari-packages/react-code": patch
"virtari": minor
---

A line marker and the line under it are one. Underlined tabs show their indicator at full thickness on the rule of the list, and inside a `Header` both underlined tabs and `Nav` take the full height of the row, so the marker lies on the header's bottom line. Code keeps its indent when the line number gets a second digit. `virtari check` reports a second row of tabs or segments under the first (`VDS026`) and a marker that floats above the line of its bar (`VDS027`); the native check has the first as `VDN027`.
