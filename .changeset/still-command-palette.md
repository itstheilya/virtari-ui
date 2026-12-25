---
"@virtari-packages/react-command": minor
---

`CommandInput` takes a `leftSection` and a `rightSection`, for a search icon and a close button or key hint, and the new `CommandFooter` holds a row under the results that stays in place while they scroll.

`CommandDialog` is held by its top edge instead of its center, so the field no longer moves while the results grow and shrink; `--command-dialog-top` sets the distance. In a short window the list gives way, not the field. The first group's heading is no longer scrolled out of view when the palette opens, and the field uses 16px text on touch screens so that phones do not zoom in.
