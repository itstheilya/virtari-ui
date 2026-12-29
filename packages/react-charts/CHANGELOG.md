# @virtari-packages/react-charts

## 0.1.0

### Minor Changes

- 4ec22f1: Add the Virtari charts pack: 19 charts on Recharts with one shared look, legend, tooltip, card, table view and motion, plus `charts-core`, the types, formats, springs and geometry that the React Native charts share.

  The categorical chart colors change. `--vds-color-chart-2` to `--vds-color-chart-8` are now fixed hues in an order that stays apart for color-blind readers, and no longer reuse the success, warning and danger colors. New tokens: `--vds-color-chart-scale-0` to `-5`, `--vds-color-chart-positive`, `-negative`, `-neutral`, `-grid` and `-track`.

### Patch Changes

- c2f01f0: Animation can be turned off with `data-motion="none"`.

  - Put it on `<html>` for the whole page, or on any element for what is inside it. `data-motion="full"` inside turns it on again. The system's reduced motion setting always wins. Without the attribute nothing changes.
  - States change at once and closing parts still unmount. Spinner, unknown Progress, Skeleton and a loading Toast keep a slow change of opacity. Carousel autoplay, the ScrollArea marquee and BottomNav auto-hide stop.
  - `@virtari-packages/utils`: `prefersReducedMotion(el?)` now also reads the nearest `data-motion`; new `useReducedMotion(ref?)`, `setMotion(value, el?)` and `watchMotion(listener)`. `createTravel` takes the element that holds the selection as a third argument.
  - Liquid glass keeps its springs, pull and cursor light still inside `data-motion="none"`.
  - See "Turning animation off" in `docs/motion.md` for a line that keeps the choice in `localStorage`.

- bf38bfa: The focusable plot of HeatmapChart, DonutChart and StatusChart takes the name of its chart. The number in the middle of DonutChart, RingChart and GaugeChart and the values of FunnelChart no longer overflow: a long number in the default format is written compact (123.5B), other formats shrink to the room, and screen readers and the table keep the full value. `ChartValue` gains a `tight` prop for the same behavior.
- 55a26b0: An icon beside text has one size for each text size, set by the component that holds the text: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32. It holds in buttons, tabs, chips, navigation, fields, menus, alerts, steps, labels and titles, on the web and in React Native. A `size` on an icon in one of these is ignored; before, it kept the icon at 16 or 20px in every size of the control.

  `Heading` and `Text` have a `leftSection` and a `rightSection` for an icon. The steps are the tokens `--vds-icon-beside-xs` to `--vds-icon-beside-6xl` with `--vds-icon-beside-stroke`, and `ICON_BESIDE` in `native-core`. `virtari check` reports a hand-sized icon as VDS033, and the React Native check as VDN037.

- Updated dependencies [4ec22f1]
- Updated dependencies [c2f01f0]
- Updated dependencies [aeb16a1]
- Updated dependencies [769e03c]
- Updated dependencies [bf38bfa]
- Updated dependencies [35df268]
- Updated dependencies [55a26b0]
- Updated dependencies [5c080c2]
- Updated dependencies [2030b9d]
- Updated dependencies [74ba436]
- Updated dependencies [794c4bd]
- Updated dependencies [f2badbc]
- Updated dependencies [aa2600f]
- Updated dependencies [8889fc6]
- Updated dependencies [0c1908a]
- Updated dependencies [e6aa726]
- Updated dependencies [1c6c565]
- Updated dependencies [800f0f5]
- Updated dependencies [4b183c4]
- Updated dependencies [15cf20a]
- Updated dependencies [8b9ba15]
- Updated dependencies [9b5353a]
  - @virtari-packages/charts-core@0.1.0
  - @virtari-packages/utils@0.5.0
  - @virtari-packages/react-card@0.3.1
  - @virtari-packages/react-button@1.2.0
  - @virtari-packages/react-icons@0.4.1
