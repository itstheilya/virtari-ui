---
name: virtari-react-breadcrumb
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-breadcrumb. Breadcrumb landmark supporting compound links and current-page content, array-driven collapsing and optional structured data."
---

# @virtari-packages/react-breadcrumb

Use the existing package and its composition API. Verify the installed version against this snapshot (1.0.1); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-breadcrumb`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use either items on Breadcrumb or the BreadcrumbList > BreadcrumbItem > BreadcrumbLink/BreadcrumbPage composition. Providing items takes precedence over children.
- The array renderer treats the last item as the current page even when it has href; omit href for other intentionally non-link entries. Give a non-string label an explicit name when generating SEO data.
- Place BreadcrumbSeparator between item siblings in BreadcrumbList; separators are presentational. Use BreadcrumbHome for the home shortcut and localize its label when icon-only.
- maxItems with itemsBeforeCollapse and itemsAfterCollapse controls array-mode collapsing. BreadcrumbEllipsis with items creates a dropdown; without items it is only decorative.
- Use BreadcrumbLink asChild with one router-link element that forwards props/ref. Keep leading icons explicitly decorative so the component can place its icon and label slots consistently.

## Known limits and mistakes to avoid

- seo only works with items. seoBaseUrl resolves relative URLs but does not make untrusted content safe.
- SEO script serialization escapes less-than characters before HTML embedding, preserving JSON data without emitting literal script terminators. This does not validate consumer URLs or certify the structured data for search engines.
- Do not render a second nested anchor inside BreadcrumbLink or make BreadcrumbPage clickable; use actual links for ancestors and current-page semantics for the final location.

Related package IDs: `react-nav`, `react-dropdown-menu`, `react-icons`, `primitives`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
