# virtari-color-engine

## 0.2.0

### Minor Changes

- a87edd4: Add the framework-agnostic Color Engine for OKLCH scales, accent suggestions, WCAG foreground selection, and Virtari JSON/CSS token export.
- d7df0c9: New brand colors. Primary is Ultraviolet (hue 292, step 9 `oklch(0.520 0.270 292)`), accent is a bright lime (hue 130) with dark ink, and the gray scale takes hue 292 at chroma 1.2. `--vds-color-on-accent` is dark, and accent icons and strong accent borders use step 11. The color engine defaults follow the new neutral hue. `--vds-color-chart-7` changes from violet to deep teal (ice in dark) so it stays apart from the violet `chart-1`.

### Patch Changes

- d4070b3: Generate neutrals on the Virtari Slate curve (hue 265 by default) so they match the shipped tokens, and export a separate dark-oled neutral block so a generated brand keeps the pure black canvas.
- 2030b9d: `--vds-color-neutral-bg` is translucent (`neutral-a4`), and the hover and pressed fills of the contrast soft Button and the neutral Badge follow, so a neutral tint no longer disappears on a layer of its own step. Layer separation is now tested: 1.10:1 between a canvas and what sits on it and 1.05:1 for fills, for the shipped tokens and for every gray and brand scale the color engine can generate. `--vds-color-bg-muted`, `--vds-color-bg-disabled` and `--vds-color-skeleton` move from step 3 to step 4 (shimmer to step 5, the dark selected segment to step 6), so tracks, tints and skeletons show on the Tonal canvas and on dark surfaces.
- e6aa726: Fix defects found in a full review (forms, overlays, data table, date picker, navigation, editors and color parsing), add spring-based motion, and add the `virtari check` design rules.

  Keyboard focus is a solid outline again, with the soft halo kept as decoration. Small controls get larger touch targets, autoplaying carousels and marquees get a pause button (`pauseLabel`, `playLabel`, `marqueePauseLabel`, `marqueePlayLabel`), toasts with actions stay for 10 seconds, and fields, menus and navigation use the color roles of the active surface mode.
