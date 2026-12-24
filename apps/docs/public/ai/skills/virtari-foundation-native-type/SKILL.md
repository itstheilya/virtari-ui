---
name: virtari-foundation-native-type
description: "Use when implementing or reviewing Virtari Typography. Text and Heading steps, theme.type(), custom fonts and joined scripts."
---

# Typography

Text and Heading steps, theme.type(), custom fonts and joined scripts.

- Use Text and Heading. size is a string step from "1" (12) to "9"; Text defaults to "3" (16).
- Heading level sets the announced level and the size. Set size to change only the look.
- In a style, theme.type("sm", "medium") returns family, size, weight and line height together.
- Load fonts with expo-font and pass them in fonts on the provider. Give one file per weight: { sans: { normal, medium, semibold, bold } }.
- Text does not inherit from a View in React Native. Virtari controls publish their ink and size, and strings, Text tone="inherit" and Icon inside them pick it up.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Never turn off font scaling, and never give a box with text a fixed height.
- Letter spacing breaks joined scripts. Heading drops it in right-to-left; do the same in your own styles.
- A single family name has no bold on Android unless the font file has it.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-type`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
