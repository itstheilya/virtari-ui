---
name: virtari-surface-glass
description: "Use when building, reviewing, or troubleshooting @virtari-packages/surface-glass. The glass surface mode as its own install, for interfaces over media or a colorful backdrop. Surfaces separate by a blurred backdrop."
---

# @virtari-packages/surface-glass

Use the existing package and its composition API. Verify the installed version against this snapshot (0.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `surface-glass`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Install it with `virtari init --surface glass` or `virtari add surface-glass`; the CLI adds the stylesheet after the tokens. As a package, import `@virtari-packages/surface-glass` after `@virtari-packages/tokens`.
- Set data-surface-style="glass" once, on the document root. Components need no change, because they read the same surface, overlay, navigation and field roles in every mode.
- Reduced transparency, increased contrast, forced colors and a missing backdrop blur all resolve to solid tonal values with a container border.

## Known limits and mistakes to avoid

- Do not install a mode the application does not use, and do not copy its rules into application CSS.

Related package IDs: `tokens`, `core`. Discover their focused skills from the catalog; do not load all packages at once.
