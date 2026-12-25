---
name: virtari-component-decisions
description: Use before adding, choosing, creating, wrapping, restyling or editing any component in a Virtari project in React, React Native or the design file; decides which existing component fits a need, when a new component is allowed, when installed Virtari source may be edited and which class names may be written, with rule IDs to cite in a review.
---

# Component decisions in Virtari

Follow this before the first line of interface code. The complete rules are in [component-rules.md](references/component-rules.md); read it whenever a step below is not obvious.

## The ladder

Take the first step that solves the need, and name it in the report.

1. **Use** the existing component. Find it in the table below, in the full lists ([React](references/components-react.md), [React Native](references/components-react-native.md)), with `virtari list`, or with the MCP server (`list_records`, collection `packages`).
2. **Configure** it with its props, variants, sizes and parts. Read its skill (`virtari-react-<name>` or `virtari-native-<name>`) for the exact names. A different look is a prop or a theme setting.
3. **Compose** existing components and layout components in the screen's own file.
4. **Wrap** a composition that is needed twice in one application component, in the application's own folder.
5. **Create** a new component only when all five conditions hold: searched, not only a look, needed twice or owning behavior, built from Virtari, complete in every state.
6. **Edit** installed Virtari source only for a defect that can be shown or for behavior the person asked for that nothing else can give. Run `virtari diff <item>` before and after, and list the files.

Never: change a component's look by editing it, reach into its classes or DOM from application CSS, declare a name that starts with `vds-`, open a modal from a modal, or add a `virtari-allow` comment to pass a check.

## Which component for which need

{{component-choices}}

**Parts count too.** The table also holds for a part inside another component: the search field of a table, the buttons of a calendar, a shortcut in a menu, a chevron. If Virtari has it, use it there as well. Never draw a second one, not even a small one that looks the same. An icon inside a field goes into `leftSection` of `InputField` or into `InputWrapper` with `InputIcon`, which make room for the text; never lay it over an `Input`.

### Records: DataTable, Table or cards

Stop at the first yes, and say in the report which one it was.

1. Will people sort, search, filter, page through, select, edit, reorder or switch the view of these records, now or with real data? `DataTable`.
2. Can there be more than about 50, or a number that grows without a limit? `DataTable`.
3. Is it a small set of rows and columns that is only read? `Table`. Without columns to compare: `Card`s in a `Grid`.

Never build sorting, selection, paging, a card view, a board or row dragging around `Table` or a loop of `Card`s: `DataTable` has them, from one set of columns. Never use `DataTable` for a few fixed rows. The reasons and the settings to choose are under "Records: when to use DataTable" in [component-rules.md](references/component-rules.md).

A need that is not in the table is looked up in the full component list before anything is built.

## Install only what is used

- One item per need: `virtari add <item>` when a screen needs it, never the whole collection.
- One surface mode: tonal is in the base, the others are `virtari add surface-<mode>`. More than one only when users can switch.
- A component never imports a mode or selects on a mode's name.
- Heavy parts load on demand, and nothing heavy goes into the base packages.

## Classes

- `vds-u-*`: only literal utilities that exist. Layout, spacing, sizing and overflow.
- The application's own classes: CSS Modules or one application prefix, every value a token.
- `className` or `style` on a Virtari component: only to place it in its parent, never to change its look.
- React Native has no classes: `useTheme()` and `createStyles`. The design file has none: instances and properties.

## Rules to cite

{{rules:all}}

## Before reporting

- [ ] The ladder step is named; for a new component the five conditions are written out.
- [ ] Every component is the one the table names for that need, also for the parts inside another component.
- [ ] Every set of records is a `DataTable`, a `Table` or `Card`s for the reason the three questions give.
- [ ] In the Virtari repository, `pnpm reuse:check` passes, and every new entry in `scripts/component-reuse.json` is named with its reason.
- [ ] No file in the Virtari target changed, or the change is allowed and listed.
- [ ] No selector reaches into a component and no own name starts with `vds-`.
- [ ] Only the components and the one surface mode the work uses were installed.
- [ ] The check for the platform passes with no new exception.
