---
"@virtari-packages/primitives": patch
"@virtari-packages/react-accordion": patch
"@virtari-packages/react-alert": patch
"@virtari-packages/react-avatar": patch
"@virtari-packages/react-badge": patch
"@virtari-packages/react-bottom-nav": patch
"@virtari-packages/react-breadcrumb": patch
"@virtari-packages/react-button": patch
"@virtari-packages/react-button-group": patch
"@virtari-packages/react-card": patch
"@virtari-packages/react-carousel": minor
"@virtari-packages/react-checkbox": patch
"@virtari-packages/react-chip": patch
"@virtari-packages/react-code": patch
"@virtari-packages/react-collapsible": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-command": patch
"@virtari-packages/react-copy-button": patch
"@virtari-packages/react-data-table": patch
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-dialog": patch
"@virtari-packages/react-drawer": patch
"@virtari-packages/react-dropdown-menu": patch
"@virtari-packages/react-editor": patch
"@virtari-packages/react-empty-state": patch
"@virtari-packages/react-fieldset": patch
"@virtari-packages/react-file-upload": patch
"@virtari-packages/react-flow": patch
"@virtari-packages/react-form": patch
"@virtari-packages/react-header": patch
"@virtari-packages/react-input": patch
"@virtari-packages/react-kbd": patch
"@virtari-packages/react-language-picker": patch
"@virtari-packages/react-nav": patch
"@virtari-packages/react-number-input": patch
"@virtari-packages/react-otp-input": patch
"@virtari-packages/react-pagination": patch
"@virtari-packages/react-phone-input": patch
"@virtari-packages/react-popover": patch
"@virtari-packages/react-progress": patch
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-scroll-area": minor
"@virtari-packages/react-segmented-control": patch
"@virtari-packages/react-select": patch
"@virtari-packages/react-separator": patch
"@virtari-packages/react-sidebar": patch
"@virtari-packages/react-skeleton": patch
"@virtari-packages/react-slider": patch
"@virtari-packages/react-stepper": patch
"@virtari-packages/react-switch": patch
"@virtari-packages/react-table": patch
"@virtari-packages/react-tabs": minor
"@virtari-packages/react-tag-input": patch
"@virtari-packages/react-textarea": patch
"@virtari-packages/react-timeline": patch
"@virtari-packages/react-toast": patch
"@virtari-packages/react-toggle": patch
"@virtari-packages/react-tooltip": patch
"@virtari-packages/react-tree-view": patch
"@virtari-packages/tokens": minor
"@virtari-packages/utils": minor
---

Faster and smoother motion, and a complete liquid glass mode.

- Springs are retuned to how quickly they arrive: a press lands in 101 ms, menus in 134 ms. New `--vds-spring-glide` for dialogs, drawers, sidebars and the carousel.
- Tabs: the indicator can be dragged in every variant, and `TabsPanels` follows it. `draggableIndicator={false}` turns it off.
- `data-surface-style="liquid-glass"` now covers surfaces and controls through `--vds-control-fill`, `--vds-control-solid-fill`, `--vds-control-backdrop` and `--vds-control-rim`.
- `enableLiquidGlass` and `useLiquidGlass` bend the page at glass edges in Chromium. Optional.
- Select plays an exit motion, submenus stay on screen on phones, and the ScrollArea marquee runs the right way in RTL.
