---
name: virtari-foundation-native-type
description: "Use when implementing or reviewing Virtari Typography. Text and Heading steps, theme.type(), the Virtari typefaces, custom fonts and joined scripts."
---

# Typography

Text and Heading steps, theme.type(), the Virtari typefaces, custom fonts and joined scripts.

- Use Text and Heading. size is a string step from "1" (12) to "9"; Text defaults to "3" (16).
- Heading level sets the announced level and the size. Set size to change only the look.
- In a style, theme.type("sm", "medium") returns family, size, weight and line height together.
- Without fonts on the provider, text uses the system font. For the Virtari typefaces add native-fonts: fonts={useVirtariFonts(files, language)} loads Geist, Geist Mono, Vazirmatn for fa or Readex Pro for ar, and fontsFor(language) names them when the expo-font config plugin embedded the files.
- For another typeface, load it with expo-font and pass it in fonts: one family name whose faces carry the weights, or one name per weight, { sans: { normal, medium, semibold, bold } }.
- Text does not inherit from a View in React Native. Virtari controls publish their ink and size, and strings, Text tone="inherit" and Icon inside them pick it up.

## Required usage

Use only names present in the source reference or MCP inventory. Do not invent CSS variables, utility classes, token values, arbitrary values, or Tailwind syntax. If the existing inventory cannot express a reusable design need, treat it as an upstream Virtari design-system change and update the authoritative token or utility source before application code consumes it.

## Pitfalls

- Never turn off font scaling, and never give a box with text a fixed height.
- Letter spacing breaks joined scripts. Heading drops it in right-to-left; do the same in your own styles.
- A family name that holds one regular file has no real bold on Android. Load a face per weight under that name, or give one name per weight.
- A Text has one family and no per-script fallback list. Letters the family lacks, such as Persian in Geist, come from the system font. Choose the family by the app language, not by direction.

Read [source reference](references/source.md) for exact definitions. Query MCP `list_records` in `tokens` or `utilities` for filtered, paginated inventory; use `get_record` for this section ID `native-type`. Values are source expressions: theme, inherited scope and CSS cascade determine the final computed value.
