---
"@virtari-packages/tokens": minor
"@virtari-packages/surface-bordered": patch
"@virtari-packages/react-progress": patch
"@virtari-packages/react-toggle": patch
"@virtari-packages/react-copy-button": patch
"@virtari-packages/native-tokens": minor
---

Tonal mode separates its layers again. In light the canvas is step 3 and surfaces and navigation are step 1 (new inputs `--vds-color-mode-canvas-tonal` and `--vds-color-mode-surface-tonal`), where they used to be steps 1 and 2 and read as one sheet. Dark is unchanged. Bordered mode keeps its step 1 canvas through its own input. Progress tracks, Toggle and CopyButton fills are translucent so they stay visible on the tinted canvas.
