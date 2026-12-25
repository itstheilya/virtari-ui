---
name: virtari-foundation-design-rules
description: "Use when implementing or reviewing Virtari Design rules and automatic check. Lookup tables for spacing, size, shape, color, elevation, type and motion, the layout rules that prevent overlapping components, and the rule IDs that virtari check enforces."
---

# Design rules and automatic check

Lookup tables for spacing, size, shape, color, elevation, type and motion, the layout rules that prevent overlapping components, and the rule IDs that virtari check enforces.

- Follow the loop: discover the component, compose from layout primitives, run virtari check, then look at the result at 375, 768 and 1280px, in light and dark, and in RTL. Work is not done while virtari check fails; if the page cannot be rendered, say so instead of claiming it was looked at.
- Choose spacing by relationship: icon and label 4 or 8px, label and helper 6px, closely related siblings 12px, form fields, cards in a grid and surface slots 16px, surface edge and sections 24px. The gap prop means different distances on Stack, Cluster, Row and Section; read the gap table. A gap inside a group is always smaller than the gap between groups.
- Never give an icon beside text a size: the component that holds the text sets it. One icon size per text size, everywhere: 12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32, 30 takes 36. Beside a heading or a line of text use the leftSection of Heading or Text; only an icon that stands alone has a size.
- Spacing between siblings comes from gap on the parent (Stack, Cluster, Row, Grid). Children do not carry outer margins, and a Card, Dialog or Drawer already pads its own slots.
- Choose color by role and use only the background and ink pairs in the color table. A solid fill takes only its --vds-color-on-* ink. Never consume numbered ramp steps.
- A surface mode (data-surface-style) is set once on the root or a large region and decides how surfaces separate: tonal by lightness, bordered by line, elevated by shadow. Use the same roles in every mode; never write a mode's fills, borders or shadows by hand, and never build a surface with color-mix().
- Every checked rule has an ID from VDS001 to VDS090 with the failing pattern and the replacement. The checker prints the nearest real token or utility name for a wrong one.
- Use virtari check --rules to print every rule, --json for tooling, and --no-allow to audit a project with every exception ignored.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Overlapping components come from position absolute or fixed, negative margins, translate nudges, fixed heights on text containers and fixed pixel widths. Remove the cause; do not add z-index or more margin.
- Storing a raw value in an application custom property, or in a var() fallback, is still a raw value and fails the check.
- A virtari-allow comment needs a rule ID and a real reason, covers one line, is printed in every check run, and must not be added by an agent just to make the check pass.
- The checker cannot judge whether the right role was chosen, contrast of unlisted pairs, content-driven overflow, keyboard order or values computed at runtime. Those still need a visual check.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `design-rules`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
