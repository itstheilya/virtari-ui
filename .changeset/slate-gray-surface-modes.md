---
"@virtari-packages/tokens": minor
---

Replace the neutral scale with one gray family ("Virtari Slate", hue 265) driven by `--vds-neutral-hue` and `--vds-neutral-chroma`, and stop mixing primary into surfaces. Give each surface mode its own color roles and add the `liquid-glass` mode next to tonal, bordered, elevated and glass. Add `--vds-canvas-bg`, `--vds-field-indicator`, navigation and overlay border, shadow and backdrop roles, and glass fills at computed opacity floors. Overlays now carry a shadow in every mode. Shadows use the neutral hue in light and triple strength in dark. Raise disabled text to neutral-9, intent icons to step 11, the dark focus ring to primary-10, and the light warning ring and strong border to warning-11; apply the dark chart colors to dark-oled.
