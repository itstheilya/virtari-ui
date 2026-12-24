---
name: virtari-foundation-native-theme-colors
description: "Use when implementing or reviewing Virtari Theme, colors and brand. The provider, the semantic color roles in three schemes, and how to rebrand."
---

# Theme, colors and brand

The provider, the semantic color roles in three schemes, and how to rebrand.

- Put one VirtariProvider at the root. theme is system, light, dark or dark-oled; system follows the device and picks dark, not dark-oled.
- useTheme() returns the theme. theme.color holds the roles: --vds-color-text-muted on the web is theme.color.textMuted here.
- Use createStyles((t) => ({ ... })) for styles many instances share. They are built once per theme.
- Rebrand with colors on the provider. createBrand({ primary }) from native-color-engine makes every primary role readable in all three schemes. A plain map of role names, or one map per scheme, also works.
- ThemeScope changes the theme for a part of the tree. What is not given is inherited, and overlays opened inside keep it.
- Status words and icons use theme.color.{intent}Text, or tone on Text and color on Icon. A solid fill takes theme.color.on{Intent}.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- The provider's settings are read from props only. Store the person's choice of theme yourself.
- theme.palette holds numbered steps for building tokens. Application code does not use it.
- Overriding only primarySolid leaves its pressed, tint and text roles in the old color. Use createBrand.
- PlatformColor and DynamicColorIOS bypass the theme, so contrast and scopes no longer hold.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-theme-colors`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
