---
"@virtari-packages/utils": patch
"@virtari-packages/primitives": patch
"@virtari-packages/react-tabs": patch
"@virtari-packages/react-segmented-control": patch
"@virtari-packages/react-bottom-nav": patch
"@virtari-packages/react-slider": patch
"@virtari-packages/react-switch": patch
"@virtari-packages/react-color-picker": patch
"@virtari-packages/react-data-table": patch
---

Dragging with a finger holds. In Tabs, SegmentedControl and BottomNav a finger may start on any item of a row that does not scroll, not only on the selected one: the browser took such a touch away before. A finger that rests on an item calls the selection to it, a tap that wavers stays a tap, and an item is chosen after a drag that ends where it began. A Slider's thumb keeps its place under the finger that holds it, and a touch that scrolls the page past a Slider or Switch leaves its value alone. The divider between two DataTable columns is wide enough for a fingertip. The mouse works as before.
