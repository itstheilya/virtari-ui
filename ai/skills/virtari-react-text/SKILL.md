---
name: virtari-react-text
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-text. Apply shared typography while keeping text element semantics and heading levels separate from visual size."
---

# @virtari-packages/react-text

Use the existing package and its composition API. Verify the installed version against this snapshot (1.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-text`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Text defaults to a p at size 3 and supports as=p/span/div/label/strong/em or asChild. Heading defaults to h2; set level for semantic hierarchy and size independently for visual hierarchy.
- Text and Heading sizes are strings 1 through 9, not sm/md/lg. Heading default sizes for levels 1–6 are 8/7/6/5/4/3.
- An icon beside the words goes in leftSection or rightSection of Heading and Text, without a size. It takes the size that fits the text and stays on the first line when the text wraps.
- Use normal/medium/semibold/bold weights and semantic tones. Use align=start/end for layout alignment and choose leading and wrapping according to the actual content. In either page direction, text boxes follow their first strong letter while retaining the layout side. Explicit dir on the text component takes precedence. Separate text elements can independently choose direction.
- truncate and nowrap may hide information visually; provide another available way to read essential full content. Use asChild with one child that accepts the forwarded props and preserves valid HTML semantics.

## Known limits and mistakes to avoid

- Changing Heading size does not change its semantic heading level. Do not choose h1–h6 merely to obtain a font size.
- Text and Heading do not have identical leading values: Text additionally supports loose; Heading has tracking. Use react-label for form labels when native label-specific props are needed.

Related package IDs: `react-label`, `react-layout`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
