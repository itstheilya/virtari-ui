---
name: virtari-primitives
description: "Use when building, reviewing, or troubleshooting @virtari-packages/primitives. Headless React behavior primitives underlying Virtari components, exposed through explicit package subpaths."
---

# @virtari-packages/primitives

Use the existing package and its composition API. Verify the installed version against this snapshot (1.0.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `primitives`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Import from an exported subpath such as @virtari-packages/primitives/dialog, /tabs, /slot or /direction. There is no package-root export and no styles export.
- Prefer the styled react-* component for product UI; use primitives when intentionally authoring a new reusable behavior wrapper and supply the matching visual, focus and state styles.
- Read the selected subpath barrel and implementation before composing Root, Trigger, Content, Portal or other parts: each primitive has its own supported composition and required context.
- Slot requires one valid element, merges classes/styles and composes refs. Custom child components must forward the received ref and DOM props to their actual interactive element.
- Use DirectionProvider from /direction for shared logical direction; behavior must receive the same direction as CSS. Use the specific primitive's value/defaultValue or open/defaultOpen contract instead of synchronizing duplicated local state.

## Known limits and mistakes to avoid

- A styled package name and a primitive subpath do not guarantee identical APIs or defaults; do not import every primitive from @virtari-packages/primitives.
- Slot runs the child event handler before the slot handler, but Slot itself does not skip the second handler when defaultPrevented is true. Inspect the behavior wrapper's event composition before relying on cancellation.
- An asChild anchor cannot inherit native button disabled behavior; preserve correct semantics, an accessible name and deliberate disabled-event handling.
- Headless behavior is not a promise that arbitrary compositions meet accessibility requirements. Keep provider nesting, focus restoration, keyboard bindings and labels intact.

Related package IDs: `utils`, `react-tabs`, `react-segmented-control`, `react-scroll-area`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
