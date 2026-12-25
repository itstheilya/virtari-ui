---
name: virtari-react-color-ring
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-color-ring. Picks a hue by turning a liquid bead around a ring, by touch, mouse or keyboard."
---

# @virtari-packages/react-color-ring

Use the existing package and its composition API. Verify the installed version against this snapshot (0.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-color-ring`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- value and defaultValue are one hue in whole degrees, 0 to 359. hueColor(hue) gives the sRGB hex of the color it stands for. Every such color has the same lightness and carries white text at 4.5:1.
- onValueChange runs for every degree while it is turned. onValueCommit runs once, on release or key. Save or fetch there. After a throw both already hold the hue where the bead will rest; onTurnEnd runs when it is there.
- onTurn runs on every frame the bead moves, also when a new value turns it. Write a style or a custom property there, never state, and finish expensive work in onTurnEnd.
- The bead is taken from where it is, also while it glides. A press anywhere else on the ring calls the bead over. A quick drag throws it, at most 150 degrees.
- Only the ring takes a touch. One that begins on the middle scrolls the page.
- marks draws dots on hues worth stopping at. A bead let go within 7 degrees of one rests on it. Keys still reach every degree: arrows move 1, with Shift 10, Page Up and Page Down 30, Home and End go to 0 and 359.
- size is sm (192px), md (256px), lg (340px) or full, and never wider than the parent. Use md or larger where people turn it by thumb.
- label is written under the degree and names the ring. formatValue writes the degree in the page's digits, on screen and for screen readers. children take the place of both, and a function gets the hue as it turns.
- name sends the hue with a form, and a form reset turns it back to defaultValue.

## Known limits and mistakes to avoid

- It picks a hue only. For lightness, saturation, alpha or gradients use ColorPicker.
- Without label pass aria-label or aria-labelledby.
- Hue runs clockwise from the top in right-to-left too, and ArrowRight always adds.
- A new value turns the ring the short way round and does not call onValueChange, but onTurn and onTurnEnd still run.
- With reduced motion the bead is where the pointer is at once and cannot be thrown.

Related package IDs: `react-color-picker`, `react-slider`, `color-engine`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
