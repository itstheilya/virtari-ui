---
name: virtari-react-badge
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-badge. Show compact status labels, counts, presence dots and removable tags with independent intent and appearance."
---

# @virtari-packages/react-badge

Use the existing package and its composition API. Verify the installed version against this snapshot (1.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-badge`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use color for primary/success/warning/danger/info/accent/neutral intent and variant for soft/solid/outline/subtle/soft-outline appearance. Default is primary soft at size md; sizes are xs/sm/md/lg.
- Use leftSection and rightSection for controlled icon spacing. dot replaces leftSection; onRemove replaces rightSection. dotOnly suppresses label and both sections.
- Use shape=pill for the badge role or shape=square for the navigation-item radius role, at most 8px. Square does not mean a guaranteed zero radius; it follows the active theme.
- Give removable badges a contextual, localized removeLabel. The remove button stops click propagation before invoking onRemove. Provide an accessible name or adjacent explanation for meaningful dot-only status.
- Long badge text wraps and section icons retain their geometry. asChild retains the supplied element even in dotOnly mode and honors its prevented click; use an actual button or link for keyboard interaction.

## Known limits and mistakes to avoid

- Deprecated variants default/secondary map to neutral soft, and destructive maps to danger soft; use the explicit current color and variant API.
- An onClick on the default span enables visual interaction styling but does not provide button keyboard semantics. Use asChild with a real interactive element when appropriate, and never nest the remove button inside another button.

Related package IDs: `react-chip`, `react-button`, `react-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
