---
name: virtari-react-theme-switch
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-theme-switch. Eight animated light and dark switches, and page transitions that bring the new theme in behind a wave."
---

# @virtari-packages/react-theme-switch

Use the existing package and its composition API. Verify the installed version against this snapshot (0.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-theme-switch`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Control ThemeSwitch with checked and onCheckedChange. checked means dark. useTheme supplies both: const { dark, setPreference } = useTheme(); <ThemeSwitch checked={dark} onCheckedChange={(next) => setPreference(next ? "dark" : "light")} />.
- Pick a look: sky, pill and dial are tracks; morph, eclipse, horizon, bulb and coin are icon buttons for a header. Sizes are sm, md and lg.
- effect sets how the page changes. wave and drip cross it from one side, blinds opens slats, ripple and circle grow from the switch, fade blends, none changes in one step. water and droplet bend the page along the edge like light through water, with colored fringes: water crosses from one side and droplet spreads from the switch. transition takes from, origin, duration and crest, the ribbon of color ahead of wave, drip and ripple. effect also takes a player from another package, such as themeWave() of react-wave.
- The switch turns first and the page follows THEME_LEAD (240 ms) later, so the person sees that the press was taken. ThemeSwitch does this with every effect. For another control, such as a SegmentedControl with light, system and dark, set its own state first and then call startThemeTransition(update, { effect, lead: THEME_LEAD }).
- useTheme saves the choice in localStorage, follows the system until there is one, keeps other tabs in step and sets data-theme on the root element. Put themeScript() inline in the document head so the saved theme is there before the first paint.
- wave and drip only move layers, so they stay smooth while the main thread is busy. Prefer them on heavy pages.

## Known limits and mistakes to avoid

- Set the theme inside onCheckedChange or the update callback, synchronously. A theme set later, for example after a request, is not part of the transition.
- Do not start the transition in the same step as the press of a control of your own. Its new state would only be seen after the page has changed.
- Do not add a color transition to the whole page. The package turns component color transitions off for the moment of the change.
- aria-label defaults to "Dark mode". Translate it, and keep it the same in both states.
- water and droplet bend the page only in Chromium browsers. Elsewhere water is wave and droplet is ripple. droplet is placed by script on every frame and filters the whole viewport, so prefer water on heavy pages and on phones.
- Without view transitions, with reduced motion or with data-vds-no-micro on the root element, the theme changes in one step. Elements with their own view-transition-name lose it while a theme transition runs.

Related package IDs: `react-wave`, `react-switch`, `react-segmented-control`, `tokens`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
