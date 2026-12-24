---
name: virtari-foundation-native-design-rules
description: "Use when implementing or reviewing Virtari Design rules, recipes and lookup tables. The loop, the recipes, every lookup table and the rules the checker enforces."
---

# Design rules, recipes and lookup tables

The loop, the recipes, every lookup table and the rules the checker enforces.

- Pick spacing by relationship, color by role and radius by the kind of thing, from the tables. Do not estimate.
- Run node src/virtari/ai/virtari-native-check.mjs after every change and fix every finding.
- Then look at the screen at 320 and 390 points, in light and dark, right-to-left and with large text, or say that you could not.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Do not add a virtari-allow comment to make the check pass. Ask the person first.
- A passing check says nothing about contrast of unusual pairs, overlap caused by long content, the keyboard, or focus order.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-design-rules`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
