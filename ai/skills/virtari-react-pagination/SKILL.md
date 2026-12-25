---
name: virtari-react-pagination
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-pagination. Controlled zero-based pagination with page buttons, page-size selection, range information and compound or default layouts."
---

# @virtari-packages/react-pagination

Use the existing package and its composition API. Verify the installed version against this snapshot (0.3.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-pagination`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use Pagination.Root or PaginationRoot with page, pageSize, total and onPageChange. page is zero-based, while rendered page labels are one-based; total means total row count.
- Compose Pagination.Prev, Pages, Next, Info and PageSize within the root, or use Pagination.Default/PaginationDefault for the supplied layout.
- Update application state in onPageChange and onPageSizeChange. The root clamps the displayed/requested page to available bounds, but it does not fetch data or mutate caller state.
- Use pageSizeOptions on the root or options on PaginationPageSize. Reset or reconcile the current page when the size/filter/data count changes in the consumer.
- Use PaginationInfo renderLabel and explicit previous/next children and aria-label values for localization; the built-in defaults are English.
- computePageRange is a public pure helper for numbered ranges and ellipses. Use its exact signature and PageRangeItem type rather than recreating pagination arithmetic.

## Known limits and mistakes to avoid

- Do not pass page=1 expecting the first page, or pass a page count as total.
- Changing page size only calls onPageSizeChange; it does not automatically reset page or make remote requests.
- PaginationPages currently fixes numerical order to LTR and generates English Page N accessible labels with no formatter prop. Full localization requires an intentional custom composition or component extension.
- Pagination is an exported namespace object, not a callable JSX component; use Pagination.Root or Pagination.Default.

Related package IDs: `react-data-table`, `react-table`, `react-select`, `react-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
