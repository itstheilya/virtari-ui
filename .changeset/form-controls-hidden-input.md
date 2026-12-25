---
"@virtari-packages/primitives": patch
"@virtari-packages/react-checkbox": patch
"@virtari-packages/react-switch": patch
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-segmented-control": patch
"@virtari-packages/react-slider": patch
"@virtari-packages/react-color-picker": patch
---

A required Checkbox, Switch or RadioGroup that fails native form validation now takes focus on the visible control. The hidden form input hands focus on and can no longer be toggled on its own, so the submitted value always matches what is shown.

Inside a disabled `<fieldset>`, Slider thumbs and ColorPicker sliders are no longer focusable or changed by the keyboard, and RadioGroup and SegmentedControl no longer keep an empty tab stop. Content of the fieldset legend stays enabled, as it does natively.
