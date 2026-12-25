---
"@virtari-packages/tokens": minor
"@virtari-packages/utils": minor
"@virtari-packages/surface-liquid-glass": patch
"@virtari-packages/react-alert": patch
"@virtari-packages/react-bottom-nav": patch
"@virtari-packages/react-breadcrumb": patch
"@virtari-packages/react-carousel": patch
"@virtari-packages/react-charts": patch
"@virtari-packages/react-date-picker": patch
"@virtari-packages/react-drawer": patch
"@virtari-packages/react-number-input": patch
"@virtari-packages/react-otp-input": patch
"@virtari-packages/react-pagination": patch
"@virtari-packages/react-radio-group": patch
"@virtari-packages/react-scroll-area": patch
"@virtari-packages/react-segmented-control": patch
"@virtari-packages/react-slider": patch
"@virtari-packages/react-switch": patch
"@virtari-packages/react-tabs": patch
"@virtari-packages/react-tag-input": patch
"@virtari-packages/react-toast": patch
---

Animation can be turned off with `data-motion="none"`.

- Put it on `<html>` for the whole page, or on any element for what is inside it. `data-motion="full"` inside turns it on again. The system's reduced motion setting always wins. Without the attribute nothing changes.
- States change at once and closing parts still unmount. Spinner, unknown Progress, Skeleton and a loading Toast keep a slow change of opacity. Carousel autoplay, the ScrollArea marquee and BottomNav auto-hide stop.
- `@virtari-packages/utils`: `prefersReducedMotion(el?)` now also reads the nearest `data-motion`; new `useReducedMotion(ref?)`, `setMotion(value, el?)` and `watchMotion(listener)`. `createTravel` takes the element that holds the selection as a third argument.
- Liquid glass keeps its springs, pull and cursor light still inside `data-motion="none"`.
- See "Turning animation off" in `docs/motion.md` for a line that keeps the choice in `localStorage`.
