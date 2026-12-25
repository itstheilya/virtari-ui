---
"@virtari-packages/react-accordion": patch
"@virtari-packages/react-alert": patch
"@virtari-packages/react-badge": patch
"@virtari-packages/react-bottom-nav": patch
"@virtari-packages/react-breadcrumb": patch
"@virtari-packages/react-button": patch
"@virtari-packages/react-card": patch
"@virtari-packages/react-carousel": patch
"@virtari-packages/react-charts": patch
"@virtari-packages/react-checkbox": patch
"@virtari-packages/react-chip": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-command": patch
"@virtari-packages/react-copy-button": patch
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-dialog": patch
"@virtari-packages/react-drawer": patch
"@virtari-packages/react-dropdown-menu": patch
"@virtari-packages/react-editor": patch
"@virtari-packages/react-fieldset": patch
"@virtari-packages/react-input": patch
"@virtari-packages/react-kbd": patch
"@virtari-packages/react-label": patch
"@virtari-packages/react-nav": patch
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-segmented-control": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-stepper": patch
"@virtari-packages/react-tabs": patch
"@virtari-packages/react-text": minor
"@virtari-packages/react-timeline": patch
"@virtari-packages/react-toast": patch
"@virtari-packages/react-toggle": patch
"@virtari-packages/react-tree-view": patch
"@virtari-packages/tokens": minor
"virtari": minor
---

An icon beside text has one size for each text size, set by the component that holds the text: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32. It holds in buttons, tabs, chips, navigation, fields, menus, alerts, steps, labels and titles, on the web and in React Native. A `size` on an icon in one of these is ignored; before, it kept the icon at 16 or 20px in every size of the control.

`Heading` and `Text` have a `leftSection` and a `rightSection` for an icon. The steps are the tokens `--vds-icon-beside-xs` to `--vds-icon-beside-6xl` with `--vds-icon-beside-stroke`, and `ICON_BESIDE` in `native-core`. `virtari check` reports a hand-sized icon as VDS033, and the React Native check as VDN037.
