---
name: virtari-foundation-native-accessibility
description: "Use when implementing or reviewing Virtari Accessibility and right-to-left. Names, roles, states, targets, text scaling and mirrored layout."
---

# Accessibility and right-to-left

Names, roles, states, targets, text scaling and mirrored layout.

- Wrap each control in Field with a label. The label, hint, error, required and disabled state reach the control and the screen reader.
- Icon-only buttons need accessibilityLabel. An Icon alone is hidden unless it has label.
- Virtari controls extend their press area to 44 points. Leave 8 points between small neighbours.
- Use start and end styles. Set dir on the provider, or let it follow the device. Give arrows directional.
- Transforms, gestures and measured positions do not mirror: multiply by -1 when useDirection() is rtl.
- Pass every built-in word, such as loadingText, in the app's language.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Do not show status or selection by color alone.
- Do not cap text scaling below 2.
- On Android a press area cannot reach outside the parent's bounds. Give the parent room.
- Test with VoiceOver and TalkBack on a device. The web preview has a different accessibility tree.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-accessibility`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
