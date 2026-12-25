---
name: virtari-react-screens
description: Use when building a whole screen or page with Virtari in React, such as an application shell, dashboard, table view, settings form, sign-in or pricing page, or an error, crash or not-found page; gives the composition order, the layout primitive for each need and five complete screens that pass the check.
---

# Build a screen with Virtari

A screen that follows this order cannot overlap, because nothing in it is positioned by hand. Read `virtari-design-system` first for discovery and imports.

## Order of work

1. **Name the regions.** Application shell (sidebar, header), page header, content regions. Each region becomes one layout primitive.
2. **Choose the primitive for each region** from the table below. Do not write `display: flex` or `display: grid` for something a primitive does.
3. **Choose gaps by relationship.** The gap inside a group is smaller than the gap between groups. Read the gap table in `virtari-foundation-design-rules`: the `gap` prop means different distances on `Stack`, `Cluster`, `Row` and `Section`.
4. **Fill regions with components.** Find each with `virtari list` or the MCP `list_records` tool; read its `.tsx` for props. Every form control is a Virtari component with a label.
5. **Add the states.** Empty (`EmptyState`, not an empty table), loading (`Skeleton` or the component's `loading`), error (`Alert` for a part, `ErrorPage` for a whole page), disabled. The application and its routed content each have an `ErrorBoundary`.
6. **Write the small amount of CSS that is left** in a file next to the screen, using only tokens and logical properties. Most screens need fewer than twenty lines.
7. **Check and look.** `virtari check`, then 375, 768 and 1280 wide, light and dark, and right-to-left.

## Which primitive

| Need | Use | Not |
| --- | --- | --- |
| Page width, gutters and vertical padding | `Main` with `width`, `gutter`, `padding` | a wrapper with `max-width` and `margin: auto` |
| Things stacked top to bottom | `Stack gap` | margins on the children |
| Things in a row that may wrap (buttons, filters, title and actions) | `Cluster gap`, with `justify="between"` for a title and its actions | `display: flex` with fixed widths |
| Equal columns that become one column on a phone | `Row gap` with `Col span={12} spanMd={6} spanLg={4}` | `Row cols` alone, which is not responsive |
| Cards that wrap by available width | `Grid gap minItemWidth` | a fixed column count |
| A crash, not-found, no-access, offline or maintenance page | `ErrorPage`; `fill="region"` inside the shell | `Center`, or an `EmptyState` at the top of an empty page |
| One centered column (sign-in) | `Center maxWidth` | absolute centering or `margin: auto` |
| Content beside a fixed-width panel | the layout `Sidebar` primitive | floats or absolute panels |
| Application navigation | `Sidebar` from `components/sidebar`, `Header`, `Nav`; a `Drawer` below 768px | a fixed-position sidebar |
| A second level under tabs | the items together in a `Grid`, headings on one page, a `Select` in the panel header, or a vertical list beside the panel | a second row of tabs or segments (`VDS026`) |
| Tabs or navigation with a line marker in a header | `Nav variant="underline"` or `TabsList variant="underline"` directly in the `Header`, which lay the marker on its bottom line | a wrapper with padding that lifts the line off the border (`VDS027`) |
| Something above the page (menu, dialog, toast, tooltip) | the overlay component | `position: absolute` or `fixed` and a `z-index` |
| A label or badge on the corner of a card | a `Badge` at the end of a `Cluster justify="between"` in the card header | an absolutely positioned ribbon |

A `Card`, `Dialog` and `Drawer` pad their own slots. Do not add padding inside `CardContent`, and do not put a `Card` directly inside a `Card`.

Nested corners follow one formula: inner radius = outer radius minus the gap (border plus padding), never below zero. For a card or another part with several lines that is also the most, in every radius mode, and the least is `--vds-radius-xs`; a field or one-line control keeps its own role. A Virtari surface publishes the result as `--vds-radius-fit`. A `Button` used as a card, with a name and a description, needs `--button-radius: var(--vds-radius-fit)`; inside a capsule it is a capsule; with several levels, subtract one level at a time. Virtari components do this themselves. For your own element write it with the same tokens as the container, such as `max(var(--vds-radius-xs), calc(var(--vds-radius-card) - var(--vds-space-2)))`. The table of cases is under Radius hierarchy in `virtari-foundation-design-rules`.

## Complete screens

These files pass `virtari check` and type-check against the packages. Copy the structure, not the copy text. Imports are written for a project whose `virtari.json` target is `src/virtari` with the screens in `src/app`; adjust the relative path.

| Screen | Shows | Files |
| --- | --- | --- |
| Application shell with a dashboard | sidebar that becomes a drawer on phones, sticky header, stat cards in a responsive row, filter bar, table with an empty state | [DashboardPage.tsx](references/DashboardPage.tsx), [DashboardPage.css](references/DashboardPage.css) |
| Settings form | page header, fields with labels and descriptions, select, switch and slider rows, form footer, destructive action behind an `AlertDialog` | [SettingsPage.tsx](references/SettingsPage.tsx), [SettingsPage.css](references/SettingsPage.css) |
| Sign-in | one centered column, error summary, password field, full-width submit with a loading state | [SignInPage.tsx](references/SignInPage.tsx) |
| Pricing | three plans in a responsive row with equal heights, a highlighted card, a badge in a card header, a feature list | [PricingPage.tsx](references/PricingPage.tsx), [PricingPage.css](references/PricingPage.css) |
| Error pages | a crash screen around the application, a crash region that keeps the shell and clears on the next route, a 404 page | [ErrorScreens.tsx](references/ErrorScreens.tsx) |

## Patterns worth copying exactly

- **Equal-height cards in a row.** The column is `display: flex` and the card is `flex: 1` (see `DashboardPage.css`). Never a fixed height.
- **Search field that takes the spare room.** `flex: 1 1 var(--vds-surface-width-xs)` with a `max-inline-size` from the surface width tokens.
- **Sidebar on desktop, drawer on phones.** The sidebar is hidden below 768px with a media query and the same navigation component renders inside a `Drawer`.
- **Trend that does not rely on color.** An icon and the words "Up" or "Down" next to the number; `tone` follows good or bad, not up or down.
- **Icon-only button.** `iconOnly` with an `aria-label`.
- **Icon beside text.** `<Heading leftSection={<IconUsers />}>`, `<Text leftSection={<IconCheck />}>`, `<Button leftSection={<IconPlus />}>`, `<InputField leftSection={<IconSearch />}>`. The icon never has a `size`: the text decides it (12px text takes 16, 14 takes 20, 16 takes 22, 18 takes 24, 20 takes 28, 24 takes 32).
- **Highlighted card.** A border color role on the card. Not a shadow, a scale or a tinted fill.

## When the layout fights back

Overlap, clipping and sideways scroll come from a short list of causes. Remove the cause; never add `z-index`, a margin or a transform.

| Symptom | Cause | Fix |
| --- | --- | --- |
| Two things overlap | `position: absolute`, a negative margin or a translate | put both in a `Stack`, `Cluster` or `Grid` |
| Text is cut off or spills out of its box | a fixed `height` on a box that holds text | remove the height; use `min-block-size` with a size token if a minimum is needed |
| An error or empty page sticks to the top | a plain block parent, or a parent that does not pass its height on | `ErrorPage`; for a region, `flex: 1` in a flex column on every parent up to the shell |
| The page scrolls sideways on a phone | a fixed pixel width, or a flex child that cannot shrink | use `%`, `fr` or a width token, and `min-inline-size: 0` on the flex child |
| A row does not wrap | `Row` or a hand-written flex row for items that should wrap | `Cluster` |
| Cards in a row have different heights | the cards are not stretched | the equal-height pattern above |
| A sticky header covers content | a hand-written sticky or fixed bar | `HeaderMain sticky` from the header component |
