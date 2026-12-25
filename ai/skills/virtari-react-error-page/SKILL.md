---
name: virtari-react-error-page
description: "Use when building, reviewing, or troubleshooting @virtari-packages/react-error-page. Show a full-height, centered page for a crash, a missing page, no access, no connection or maintenance, and catch render errors with the error boundary that shows it."
---

# @virtari-packages/react-error-page

Use the existing package and its composition API. Verify the installed version against this snapshot (0.1.0); do not invent exports, class names, CSS variables, or Tailwind utilities.

**In a project that has `virtari.json`, import this from the local target, for example `<target>/components/<item>`.** Every `@virtari-packages/*` import path below applies only to package-consumer mode, and `virtari check` rejects it in a source-owned project. For props, the component's `.tsx` file in the target is short and authoritative.

## Workflow

1. Read [API and entry points](references/api.md) for exact public names, CSS imports and source types. Before recreating this behavior, inspect `virtari.json` and the configured local target. If `virtari list` shows a matching registry item but it is absent locally, install that exact item with `virtari add <item>` and import the installed source.
2. Apply the package guidance below; use [examples](references/examples.md) for existing compositions. Examples may require their page helpers and docs scaffolding.
3. Read [design rules](references/design.md) before changing shape, spacing, surfaces, or interaction. Consume existing `--vds-*` semantic variables and exact `vds-u-*` utilities.
4. For complete repository context, use MCP `get_record` with collection `packages`, id `react-error-page`, then `read_source` for the returned source IDs. Without MCP, use the source paths in the checked-out repository.
5. Check keyboard, focus, accessible naming, disabled/error states, RTL and theme behavior applicable to the change. Preserve native form behavior and consumer event handlers.

## Integration rules

- Use ErrorPage when an error or a missing thing takes the place of a whole page or a whole region. A failed part of a page that still works is an Alert, and a list with nothing in it is an EmptyState.
- fill="screen" (the default) renders main and is at least as tall as the window. Below a header that stays, set --error-page-offset once on the shell to the header's height, and the page takes exactly the rest.
- fill="region" renders a section that fills what its parent has left, at least 24rem, so the header and the sidebar stay. The parent must pass its height on: a flex column, a 1fr grid row or a definite height.
- Order the parts as ErrorPageMedia, ErrorPageCode, ErrorPageTitle, ErrorPageDescription, ErrorPageActions. The message is in the exact middle. Add no padding, margin, Card, Center or Section around it.
- ErrorPageArt draws the kinds crash, not-found, forbidden, offline and maintenance in the theme's colors, and mirrors in right-to-left. Its parts move into place once, and stand still with reduced motion. An Icon or an image also fits in ErrorPageMedia.
- Say what happened, whether anything was lost, and what to do. Give one solid Button size="lg" and at most one ghost one. Below 30rem of its own width they stand one above the other.
- Put ErrorPageDetails with a static CodeBlock in footer. It uses the browser's details element, stays closed at the bottom and does not move the message while there is room.
- Use two boundaries: ErrorBoundary around the application with a screen, and one around the routed content with a region and resetKeys={[route]}, which clears the error when the person goes elsewhere. fallback is a node or a function of { error, reset }, and onError is the place to report.
- Set focusOnMount when the page replaces something a person was using. Focus moves to the title, so it is read out. Leave it off when the browser itself loaded a 404 page.

## Known limits and mistakes to avoid

- ErrorBoundary catches errors thrown while rendering. Errors in event handlers, timers and promises, and errors during server rendering, do not reach it: catch them and set state.
- ErrorPageTitle is an h1. Set level={2} in a region of a page that has its own title.
- There must be one main per document. When fill="screen" is rendered inside an existing main, pass as="section".
- The picture is hidden from assistive technology, so the title has to say what happened.
- ErrorPage does not set the document title or the HTTP status. A server must still answer 404 or 503.
- Never show a stack trace, an address or a token of the person in the visible message. In production leave technical details out, or show only a reference number.

Related package IDs: `react-button`, `react-empty-state`, `react-alert`, `react-code`, `react-layout`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Never write a raw value: no hex, rgb or named color, and no px, rem or em for spacing, size, radius, shadow, type, z-index or motion (1px and 2px borders excepted). Use `var(--vds-*)` semantic roles, never numbered color steps.
- Never guess a name. A `--vds-*` token or `vds-u-*` class must exist in the installed source. There are no Tailwind classes, arbitrary values or `hover:` variants.
- Never write a raw `<button>`, `<input>`, `<select>`, `<textarea>`, `<dialog>`, `<table>` or `<hr>` when the Virtari component exists. Search the target, then `virtari list`, before creating one.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Never position application content with `absolute` or `fixed`, a negative margin or a `translate` nudge. Lay siblings out with Stack, Cluster, Row or Grid and a gap.
- Never use `left`/`right` properties, `!important` or `outline: none`. Every control has an accessible name.
- Done means `virtari check` reports no finding. The lookup tables and every rule are in `virtari-foundation-design-rules`; the shared design contracts are kept once, in the `virtari-design-system` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
