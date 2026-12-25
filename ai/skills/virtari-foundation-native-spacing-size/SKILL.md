---
name: virtari-foundation-native-spacing-size
description: "Use when implementing or reviewing Virtari Spacing, size and shape. Relationship spacing, the space scale, the touch control ramp, radius roles and width roles."
---

# Spacing, size and shape

Relationship spacing, the space scale, the touch control ramp, radius roles and width roles.

- Choose spacing by relationship with theme.spacing: labelGap 6, clusterGap 8, stackGap 12, slotGap 16, gapSection 24. theme.space is the plain scale.
- Spacing between siblings is gap on the parent. Children carry no outer margins.
- Sizes keep their web names and are finger-sized: md is 44. Use minHeight, so a box grows with its text.
- Use the radius role of the thing: input, button, card, dialog, badge. The number changes with the provider's radius mode.
- A part inside a rounded container takes the outer radius less the gap (border + padding), never below zero: innerRadius(outer, gap, own). With several levels, subtract one level at a time.
- density="compact" brings the web pointer ramp for tablets with a trackpad.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Do not use compact density on a phone. Targets drop to 24 points.
- A token multiplied by an arbitrary factor is still a raw value.
- In round and pill mode theme.radius.button and theme.radius.input are 9999. Do not compute with them, except through innerRadius().

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-spacing-size`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
