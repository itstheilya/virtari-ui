---
name: virtari-foundation-surface-styles
description: "Use when implementing or reviewing Virtari Surface styles and field tones. One scoped appearance contract for quiet borders, tonal fills, shadows and stronger tinted fields."
---

# Surface styles and field tones

One scoped appearance contract for quiet borders, tonal fills, shadows and stronger tinted fields.

- Tonal is the default and part of the tokens. Bordered, elevated, glass, liquid glass and Crystal glass are separate installs: `virtari init --surface <mode>` or `virtari add surface-<mode>`. Install one mode, or several only when the people using the application can switch between them.
- Use data-surface-style='tonal', 'bordered', 'elevated', 'glass' or 'liquid-glass', set once on the document root or one large region. The default token intent is tonal. Components consume --vds-surface-*, --vds-overlay-*, --vds-navigation-bg and --vds-field-* roles, so application code uses the same roles in every mode. Crystal glass has no value of its own: it is liquid-glass drawn by useCrystalGlass() from its own package.
- Glass blurs the application's own backdrop behind surfaces; liquid glass makes everything glass: surfaces, controls, bars and overlays bring their own translucent fill, tone filter and rim, so application code adds no backdrop-filter and lowers no fill's opacity. Both resolve to solid tonal values under reduced transparency, increased contrast, forced colors and where backdrop blur is unsupported. With MCP, the modes collection holds one record per mode with its rules.
- Bordered uses step 6 on containers, which is decorative, and neutral-a9 on controls. Elevated uses a small shadow on surfaces and fields and a large one on overlays.
- Use data-field-tone='strong' on a field or group to select neutral-a4 alpha fill; use data-field-tone='default' to reset within that group. Strong deepens light surfaces and lifts dark surfaces while retaining host tint.
- Colors rebind at theme, style and tone boundaries, so a nested theme keeps the mode around it. Variables that start with --_vds- are private to the mode packages; use the public attributes rather than writing them.
- Stronger contrast and forced colors preferences replace quiet boundary roles without removing semantic errors, selection or focus indicators.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- data-surface-style does nothing for a mode that is not installed: the roles stay tonal. `virtari check` reports it as VDS025.
- Bordered does not mean heavy borders. Quiet decorative borders are not a guaranteed 3:1 control boundary on every host.
- Style and tone are independent of radius mode. Do not encode a radius personality into a surface appearance name.
- Do not overwrite a component's validation or explicit outline behavior merely to force the global tonal mode.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `surface-styles`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
