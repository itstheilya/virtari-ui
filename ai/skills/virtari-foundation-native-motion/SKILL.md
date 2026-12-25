---
name: virtari-foundation-native-motion
description: "Use when implementing or reviewing Virtari Motion. The named springs, fades, reduced motion and gestures."
---

# Motion

The named springs, fades, reduced motion and gestures.

- Virtari components already move. Do not add press, enter or exit motion to them.
- Move things with springTo(value, name, reduced). quick is for pressing down and closing, press for letting go, slide for menus and selection indicators, glide for dialogs, drawers and sheets, settle for lists making room, bud for a small part arriving.
- Fade with fadeTo(value, "fast"). Opacity and color never use a spring.
- Pass useReducedMotion() on. It follows the device unless the provider's motion prop says otherwise.
- Collapse opens content in the page. usePresence keeps an overlay mounted until its exit has finished. useTravel (native-travel) is the indicator that can be dragged between items.
- Gestures use the hooks of Gesture Handler 3, and call back to React with scheduleOnRN from react-native-worklets.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- withTiming and withSpring without a Virtari config use the library's own feel. Use springTo and fadeTo.
- Do not read sharedValue.value while rendering.
- A drag that is the only way to do something locks people out. Add buttons or accessibilityActions.
- The web preview does not show how a gesture feels on a phone. Try it on a device.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-motion`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
