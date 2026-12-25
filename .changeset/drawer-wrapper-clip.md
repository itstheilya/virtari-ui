---
"@virtari-packages/react-drawer": patch
---

`[data-vds-drawer-wrapper]` clips with `overflow: clip` instead of `hidden`, so sticky headers inside the wrapper keep sticking. `scaleBackground` shrinks the page around the visible edge of the viewport, so a page that is scrolled no longer jumps.
