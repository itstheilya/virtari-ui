---
name: virtari-color-engine
description: "Use when building, reviewing, or troubleshooting virtari-color-engine. Framework-agnostic OKLCH scale generation, brand-aware neutral recommendations, accent harmony suggestions, WCAG contrast selection and portable Virtari theme export."
---

# virtari-color-engine

Use the existing package and its composition API. Verify the installed version against this snapshot (0.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `color-engine`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Install 'virtari-color-engine' for headless use, or add its editable source through the Virtari source registry.
- Use NEUTRAL_PALETTE_PRESETS for curated named gray foundations and recommendNeutralPalette(primary, accent?) for an automatic brand-aware neutral tint.
- Use generateNeutralScale for tinted gray palettes, suggestAccents for color-theory candidates and generateVirtariTheme for complete light, dark and dark-oled token documents.
- For a No Accent system, pass neutralAccent: true. Components retain their accent token roles, but those roles resolve to the neutral scale; do not introduce another brand color role.
- Use themeToCss or themeToJson for portable outputs. The CSS export binds Virtari primitive scales and the canonical on-primary and on-accent foreground roles.
- Use chooseForeground and contrastRatio for opaque sRGB pairs, then validate the final composited interface in its real states.

## Known limits and mistakes to avoid

- The contrast result covers the supplied color pair; it does not establish page-level WCAG conformance.
- Do not present WCAG 3 or APCA as stable conformance standards.
- Virtari color themes use Primary, Accent and Neutral roles. Keep Accent naming consistent across code and documentation.
- Do not create parallel color variables when a generated Virtari role already exists.

Related package IDs: `tokens`, `react-color-picker`, `react-layout`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
