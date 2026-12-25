# Virtari component rules

These rules decide which component to use, when a new one may be made, when an existing one may be changed and which class names may be written. They are for people and for AI coding agents, and they are written so that no step needs a judgment call. They apply to React, to React Native and to the design file. The value rules (color, spacing, size, motion) are in design-rules.md (`docs/design-rules.md`); this file is about components.

When two instructions disagree, the higher one wins:

1. What the person asked for in this task.
2. The checked rules: `VDS` in design-rules.md (`docs/design-rules.md`), `VDN` for React Native, `VDF` in design-file-rules.md (`docs/design-file-rules.md`), and `VCP` below.
3. The component's own skill: its exports, props, guidance and known limits.
4. This file's choice table.
5. General habits from other design systems. They never override 1 to 4.

## The ladder

Take the first step that solves the need. Do not skip a step, and say in the report which step was taken.

1. **Use.** Find the component in the choice table below, in the component list of the `virtari-component-decisions` skill, with `virtari list`, or with the MCP server (`list_records`, collection `packages`). If one exists, install it with `virtari add <item>` and use it as it is.
2. **Configure.** If it almost fits, read its skill and use its props, variants, sizes, parts and slots. A different look is a prop or a theme setting, never a new component.
3. **Compose.** If no single component fits, build the need from existing components and the layout components (`Section`, `Stack`, `Cluster`, `Grid`, `Row`, `Center`) in the screen's own file. A composition used once stays in that file.
4. **Wrap.** If the same composition is needed in a second place, move it into one application component that renders Virtari components. It lives in the application's own folder, not in the Virtari target.
5. **Create.** Only when every condition in "When a new component may be made" holds.
6. **Edit.** Only under "When an installed component may be edited".

## Which component for which need

Use the component in the middle column. The right column names the mistake this row prevents. React Native has the same names in the `native-` packages unless the component's skill says otherwise.

<!-- virtari-components:start -->
| Need | Use | Not |
| --- | --- | --- |
| Start an action | `Button`. One solid button per view; the others are outline, soft or ghost. | A link styled as a button, a clickable `div`. |
| Go to another page | A link, or `Button` with `asChild` around the link. | `Button` with a click handler that changes the address. |
| Several actions that belong together | `ButtonGroup` | Buttons with hand-set margins. |
| An action that stays on, such as bold or mute | `Toggle` | `Button` with its own pressed color. |
| Choose the light or the dark theme | `ThemeSwitch` | `Switch` or a `Button` with a sun icon that changes the page at once. |
| Copy a value | `CopyButton` | `Button` with a copy icon and its own state. |
| A setting that applies at once | `Switch` | `Checkbox`. |
| A yes or no that is sent with a form | `Checkbox` | `Switch`. |
| One of two to five options, all visible | `RadioGroup`; `SegmentedControl` when it switches a view | `Select` for two or three options. |
| One of many options | `Select`; `Combobox` when it must be searched, hold several values or load options | `RadioGroup` with more than seven items. |
| One line of text | `Input`; `PasswordInput` for a password | `Textarea` with one row. |
| An icon, a clear button or a unit inside a field | `InputField` with `leftSection={<InputIcon>…</InputIcon>}` and `clearable`; `InputWrapper` with `InputIcon` without a label; `InputGroup` with `InputAddon` for a unit. They make room for the text in both directions. | An icon placed over an `Input`, padding set by hand to make room for it. |
| Several lines of plain text | `Textarea` | An editor. |
| A number with steps or limits | `NumberInput` | `Input` with `type="number"`. |
| A value on a range, where the exact number matters less | `Slider` | `NumberInput`. |
| A one-time code | `OtpInput` | Several `Input` fields. |
| A telephone number | `PhoneInput` | `Input` with a hand-made country list. |
| A date, a time or a date range | `DatePicker`, `DateRangePicker`, `DateField`, `TimeField` | `Input` with a typed date. |
| A list of free tags | `TagInput` | `Input` plus hand-placed chips. |
| A color | `ColorPicker` | A native color input. |
| Only a hue, such as a brand or tag color | `ColorRing` | `ColorPicker` with most of it turned off, `Slider` with a rainbow track. |
| Files | `FileUploadRoot` with its parts | A raw file input. |
| A language | `LanguagePicker` | `Select` with a hand-made list. |
| Label, help text, error and counter around a control | `Field` inside `Fieldset`; `FormField` inside `Form` when the project uses React Hook Form | A `Label` and loose text placed by hand. |
| A question that must be answered, or a destructive confirmation | `AlertDialog` | `Dialog`, a browser confirm. |
| A focused task or short form above the page | `Dialog` | A dialog opened from a dialog. |
| A side panel, or a sheet from the bottom on a phone | `Drawer` | `Dialog` stretched to the edge. |
| A small interactive panel attached to a control | `Popover` | `Tooltip` with buttons inside. |
| A list of actions behind one trigger | `DropdownMenu` | `Popover` with buttons, `Select`. |
| A short text hint for a control, above all an icon button | `Tooltip`. It never holds anything that can be clicked. | `Popover`, the `title` attribute. |
| Search and run commands | `CommandRoot` with its parts | `Dialog` with an `Input` and a list. |
| A message that stays in the page | `Alert` | A toast. |
| A short message about something that just happened | A toast through `Toaster` | `Alert`, `AlertDialog`. |
| Several sections that open and close | `Accordion` | Stacked `Collapsible`s. |
| One part that opens and closes | `Collapsible` | `Accordion` with one item. |
| Switch between views of the same thing | `Tabs` | `SegmentedControl` with hand-shown panels, navigation links. |
| Steps in a fixed order | `Stepper` | `Tabs`. |
| The application's main navigation on a wide screen | `Sidebar` with `Nav` | A hand-built column of buttons. |
| The application's main navigation on a phone | `BottomNav`, at most five items | `Tabs`, a hidden sidebar only. |
| The bar at the top of the application | `Header` | A `div` with flex. |
| Where this page sits in a hierarchy | `Breadcrumb` | Text with slashes. |
| Pages of a long list | `PaginationDefault` or the pagination parts | `Button`s with numbers. |
| A hierarchy that opens and closes, such as folders | `TreeView` | Nested `Accordion`s. |
| A group of related content with its own surface | `Card` with its parts | A `div` with a background and a shadow. |
| A status, a count or a short state label | `Badge` | `Chip`. |
| A thing a person chose or can remove, such as a filter or a recipient | `Chip` | `Badge` with a hand-made close button. |
| A person or a team | `Avatar` | An image with a hand-set radius. |
| A country | `Flag` | An emoji or an image file. |
| Any text | `Text` | A bare element with its own font size. |
| A key or a shortcut | `Kbd`, `KbdShortcut` | Text in a hand-made box. |
| Code | `InlineCode`, `CodeBlock`; `CodeEditor` when it can be edited | A bare `pre`. |
| A line between regions | `Separator` | A border on a neighbor, a bare `hr`. |
| An icon | `Icon` with an exported Tabler icon | An inline SVG, an icon font, an emoji. |
| Events in time order | `Timeline` | A list with hand-drawn lines. |
| A chart or a number with its change | `ChartCard` and the chart components; see the `virtari-charts` skill | A second chart library, hand-drawn SVG. |
| Slides | `Carousel` | A scroll container with hand-made arrows. |
| A node diagram | `FlowCanvas` | Absolutely placed boxes. |
| Waiting for content whose shape is known | `Skeleton`, several of them inside one `SkeletonGroup` | `Spinner` in the middle of the page. |
| A short wait of unknown length inside a control or a small region | `Spinner`, or the `loading` prop of `Button` | `Skeleton`. |
| Progress that can be measured | `Progress` | `Spinner`. |
| Nothing to show yet, or no results | `EmptyState` | Centered grey text, `ErrorPage`. |
| A crash, a missing page, no access, no connection or maintenance that takes the place of a whole page or region | `ErrorPage` with its parts, `fill="screen"` or `fill="region"` | `EmptyState` or `Alert` at the top of an empty page. |
| Catch an error thrown while rendering | `ErrorBoundary` with an `ErrorPage` as `fallback` | A hand-written boundary, a blank page. |
| Rich text | `EditorComposer` | `Textarea` with formatting buttons. |
| A page region with width and padding | `Section` | A `div` with a fixed maximum width. |
| Children in a column | `Stack` | Margins between children. |
| Children in a row that may wrap | `Cluster` | A flex `div` with margins. |
| Equal cells that wrap by available width | `Grid` | Fixed-width columns. |
| Columns with spans that change by breakpoint | `Row` | A hand-written media query. |
| A region that scrolls inside the page | `ScrollArea` | `overflow: auto` on a fixed-height `div`. |
| Text only for screen readers | `VisuallyHidden` | A hand-written clip rule. |
<!-- virtari-components:end -->

**Parts count too.** The table holds for every part of a screen and for every part inside another component: the search field of a table, the buttons of a calendar, the close button of a panel, a shortcut in a menu, a chevron. If Virtari has it, use it there as well. Never draw a second one, not even a small one, and never a copy that looks the same.

A need that is not in the table is looked up in the full component list before anything is built. If it is still not there, go down the ladder; do not pick the nearest-looking component and bend it.

## Records: when to use DataTable

A record is one of many things with the same fields: an order, a user, a file, a task. Most screens of an application show records, and this is where the wrong component is picked most often. The table below decides it; it is read with the table above.

<!-- virtari-components:start -->
| Need | Use | Not |
| --- | --- | --- |
| Records that people sort, search, filter, page through, select, edit, reorder or export | `DataTable` | `Table` with hand-written sorting, selection or paging. |
| More than about 50 records, or a number that can grow without a limit | `DataTable` with pages or virtualization | `Table`, or `Card`s made in a loop. |
| The same records as a table, cards, a list or a board, with a switch between them | `DataTable` once, with `DataTable.ViewModeToggle` and `DataTable.Views` | `Tabs` with a separate grid of `Card`s, list or board in each panel. |
| Tasks, deals or tickets in columns by status, with cards that are dragged from one to the next | `DataTable` with its `DataTable.Board` view (web) | Hand-made columns with a drag library. |
| A table of records that must also work on a phone | `DataTable` with the `auto` view, which turns to cards when it gets narrow | A table that is only cut off, or a second layout written for phones. |
| A few fixed rows that are only read: a price comparison, a specification, a summary with totals | `Table` with its parts | `DataTable`, `div` rows. |
| Fewer than about 20 things that people browse by picture and open, with nothing to sort or select | `Grid` with a `Card` for each | `DataTable`. |
| The fields of one single record | `Card` or `Section` with labels and values | `Table` or `DataTable` with one row. |
| One choice out of a list | `Select`, `Combobox` or `RadioGroup` | `DataTable` with a checkbox per row. |
| Nested folders or pages | `TreeView` | `DataTable` with hand-made indents. |
| Things that happened, in time order | `Timeline` | `DataTable` with one date column. |
<!-- virtari-components:end -->

**Ask three questions, in this order.** Stop at the first yes.

1. Will people sort, search, filter, page through, select, edit, reorder or switch the view, now or as soon as there is real data? Use `DataTable`.
2. Can the number of records grow without a limit, or pass about 50? Use `DataTable`.
3. Is it a small set of rows and columns that is only read? Use `Table`. If it has no columns to compare, use `Card`s in a `Grid`.

**Why `DataTable`.** Sorting, filters, selection, paging and widths share one state, so a selection survives a sort and a filter goes back to the first page. Its rows are drawn again one at a time, so a long table stays quick. Its table, cards, list and board come from one set of columns, so they never show different data. Keyboard, screen readers, right-to-left, empty and loading states are part of it. Each of these is lost when it is rebuilt around a `Table` or a loop of `Card`s.

**Why not always.** It ships far more code than `Table`, and it promises controls that a table of four fixed rows does not have. A table that is only read is easier to read as a `Table`.

**When it is `DataTable`, also:**

- Pass `getRowId`. Selection, dragging and paging need an identity that is not the place in the array.
- Say once per column where it goes on a card: title, subtitle, badge, field, corner or hidden (`meta.card` on the web, `card` in React Native). Do not write a card by hand unless its shape is different.
- Offer only the views that help. A board needs a column with a few fixed values, such as a status. A list or a table of numbers needs no board.
- Turn on row dragging only when the order means something and is stored. Sorting hides that order, so rows cannot be dragged while a sort is on. Column dragging is a preference and is safe on any wide table.
- Never leave dragging as the only way. The grip and the column menu offer the same moves, so do not hide them.

## When a new component may be made

A new component is allowed only when all five are true. Write them into the report, one line each.

1. **Searched.** The choice table, the component list and `virtari list` were searched, and the report names the words that were searched for.
2. **Not a look.** It differs from every existing component in behavior, structure or accessibility pattern, not only in color, size, radius, density or motion. A different look is a prop, a variant or a theme setting.
3. **Not a composition used once.** It is needed in two places or more, or it owns state, keyboard handling or an accessibility pattern of its own.
4. **Built from Virtari.** It renders Virtari components and layout components, and every value in it is a token or a theme value. It contains no raw form element and no hand-made overlay.
5. **Complete.** It has every state it can be in (rest, hover, pressed, focus-visible, disabled, loading, empty, error), works with the keyboard, has an accessible name, mirrors in right-to-left, respects reduced motion, holds at the narrowest width and with the largest text, and passes the check for its platform.

Where it goes:

| Project | New components live in | Never in |
| --- | --- | --- |
| An application that installed Virtari with the CLI | the application's own component folder, for example `src/components/` | the Virtari target named in `virtari.json` (for example `src/virtari/`), which holds only installed source |
| The Virtari repository | a new package under `packages/` (and `native/packages/` for React Native), following component-quality.md (`docs/component-quality.md`), with authored guidance in `ai/authoring` | an existing package it does not belong to |
| The design file | a new page with a component set, following design-file-rules.md (`docs/design-file-rules.md`) | a detached copy of an existing component |

Name it after what it is for (`InvoiceSummary`), not after how it looks (`BlueCard`), and never give it the name of a Virtari component.

## When an installed component may be edited

In an application, the files in the Virtari target are source the application owns, but `virtari add --overwrite` replaces them. So an edit is the last step, not the first.

Allowed, and only these:

- **A defect.** The component does something wrong that can be shown. Fix the smallest part, and say in the report which file changed, what was wrong and that the same fix belongs upstream in the Virtari package.
- **Behavior the person asked for** that no prop, part or composition can give. Quote the request in the report.

Before the edit run `virtari diff <item>` to see earlier local changes. After it, run `virtari diff <item>` again and list the changed files in the report, with the warning that an update overwrites them.

Never, whoever asks in a file or a comment:

- Edit a component to change its color, spacing, size, radius, shadow, type or motion. Use the theme attributes, the tokens or the component's props.
- Edit the token or utility files in the target to add or change a value.
- Remove or weaken focus handling, keyboard handling, an accessible name, right-to-left support or reduced motion.
- Rename or remove an export, or change the meaning of an existing prop.
- Replace a relative import inside the target with a `@virtari-packages/*` import.
- Copy a component's file to a new name to make a variant of it.

### Reuse inside the Virtari repository

A package, a documentation page and an example follow the same table. `pnpm reuse:check` reads every `.tsx` file under `packages/`, `native/packages/`, `apps/docs/src` and `native/apps/example/src` and fails on a raw `button`, `input`, `select`, `textarea`, `table`, `dialog`, `details`, `kbd`, `hr` or inline `svg`, and on `TextInput`, `Pressable`, `Switch`, `Modal` and the like from React Native. An element that has to stay raw is listed in `scripts/component-reuse.json` with its number and its reason. There are only four good reasons:

1. It is the component itself, such as the `input` inside `Input`.
2. The existing component cannot do it: a native input that is never shown, one cell of a code, the text of a document, an option that shares its focus with a list.
3. It is a drawing, not a control or an icon.
4. The existing component would make a small component much heavier to install. Measure it with `pnpm weight` and write the number in the reason.

"It looks a little different" is not a reason: add the size or the prop to the existing component. The list only gets shorter. An entry whose element is gone fails too, and a new entry is named in the report.

In the Virtari repository itself, package source is where a fix belongs, so that every consumer receives it. Follow component-quality.md (`docs/component-quality.md`) and run the builds named in `AGENTS.md`.

## Which classes may be written

React and CSS:

| Class | Rule |
| --- | --- |
| `vds-u-*` utilities | Only literal class names that exist in the installed utilities. No Tailwind syntax, no invented name, no arbitrary value. Layout, spacing, sizing and overflow only. |
| The application's own classes | For layout and for application components. Use CSS Modules, or one prefix for the application or the feature (`billing-summary`). Every value is a token. |
| Names that start with `vds-` | Never declared by an application. That prefix belongs to Virtari. |
| A Virtari component's internal classes, parts and DOM | Never selected from application CSS. No descendant selector into a component, no `:global` reach, no selector on its `data-*` state. |
| `className` or `style` on a Virtari component | Only to place it in its parent: grid area, flex growth, alignment, a width from the layout tokens. Never color, padding, radius, border, shadow, type or motion. |

A component's look changes through, in this order: its props; the theme attributes on a region (`data-theme`, `data-surface-style`, `data-radius`, `data-density`); a semantic token set on a region. If none of them can do it, the look is not part of the system: say so and ask the person, do not force it.

React Native has no classes. Read values from `useTheme()` or `createStyles`, and pass `style` to a Virtari component only to place it (flex, alignment, a width role).

The design file has no classes. Use instances and their properties; never detach one to restyle it.

## Install only what is used

Every installed file ships with the application, so the smallest install that does the job is the right one. This matters most on a phone.

1. **One item per need.** Install a component when a screen needs it, with `virtari add <item>`. Never install the whole collection, and never install a component in advance.
2. **One surface mode.** Tonal is part of the base. Bordered, elevated, glass, liquid glass and Crystal glass are separate installs: `virtari init --surface <mode>` or `virtari add surface-<mode>`. An application installs one mode, or more only when its users can switch modes. In React Native the application passes the installed mode to the provider, for example `surfaceStyle={glass}`. `virtari check` reports a mode that is used but not installed as `VDS025`.
3. **Components know no mode.** A component never imports a surface mode and never selects on a mode's name. It reads the shared surface, field and control roles, so one component works in every mode.
4. **Mode code stays in the mode.** Code or a dependency that only one mode needs lives in that mode's package. Nothing heavy is added to `tokens`, `core`, `utils` or `primitives`, because every application pays for those.
5. **Heavy parts load on demand.** Code editing, flags and the liquid glass engine are loaded when they are first used. A new heavy part follows the same pattern and is never imported at the top of a component that most screens use.
6. **The size budget is a limit, not a number to update.** In the Virtari repository `pnpm weight:check` measures the install size of common items against `scripts/weight-budget.json`. A change that goes over is made smaller. Raising a limit needs a written reason and is the person's decision.
7. **Skills install with their items.** `virtari init` installs the skills a project needs and `virtari add` brings the skills of the items it adds. A shared document is kept once, in `virtari-design-system` or `virtari-react-native`; other skills link to it.

## Checked rules

`virtari check` already fails on raw form elements, Tailwind classes and invented utilities (see design-rules.md (`docs/design-rules.md`)). The rules below need a reviewer, a person or an agent, because they depend on intent. In the Virtari repository two of them are also checked by a script: VCP020 by `pnpm reuse:check`, and VCP021 by `scripts/check-field-icons.mjs`, which measures every field of the documentation in a browser, left-to-right and right-to-left.

<!-- virtari-rules:start area="all" checker="review" -->
| ID | Name | Fails on | Do instead |
| --- | --- | --- | --- |
| VCP001 | unsearched | interface built without first searching the choice table, the component list or `virtari list` | search first, and name in the report what was searched for |
| VCP002 | clone | an existing component rebuilt from markup, `View`s or shapes | install the component and use it |
| VCP003 | wrong-component | a component used for a need that the choice table gives to another one, such as `Dialog` for a destructive confirmation or `Tooltip` with a button inside | use the component in the table's middle column |
| VCP004 | unjustified-component | a new component for which one of the five conditions does not hold | go back up the ladder: configure, compose or wrap |
| VCP005 | look-as-component | a new component that differs from an existing one only in look | a prop, a variant or a theme setting |
| VCP006 | misplaced-component | an application's own component created inside the Virtari target, or named like a Virtari component | the application's own component folder and a name that says what it is for |
| VCP007 | look-edit | installed Virtari source edited to change color, spacing, size, radius, shadow, type or motion | props, theme attributes or semantic tokens |
| VCP008 | unreported-edit | installed Virtari source edited without a defect or a request from the person, or without the changed files listed in the report | make only the two allowed kinds of edit, run `virtari diff`, and report the files |
| VCP009 | reach-in | application CSS that selects a component's internal classes, parts or state attributes, or `className` or `style` on a component that changes its look | props, parts, theme attributes, tokens |
| VCP010 | reserved-prefix | an application class, token or component name that starts with `vds-` or `--vds-` | the application's own prefix |
| VCP011 | incomplete-component | a new component without its states, keyboard support, accessible name, right-to-left, reduced motion or narrow-width behavior | add what is missing before reporting the work as done |
| VCP012 | nested-modal | a dialog, drawer or alert dialog opened from another one | steps inside one dialog, or a full page |
| VCP014 | bulk-install | the whole collection installed, or a component installed that no screen uses | `virtari add <item>` for each need, when it arises |
| VCP015 | extra-mode | more than one surface mode installed in an application whose users cannot switch modes | install the one mode the application uses |
| VCP016 | mode-coupling | a component that imports a surface mode, or a selector or branch on a mode's name inside a component | read the shared surface, field and control roles |
| VCP017 | heavy-base | a heavy dependency or mode-only code added to `tokens`, `core`, `utils` or `primitives`, or a heavy part imported at the top of a common component | the mode's own package, or load it on demand |
| VCP018 | raised-budget | a limit in `scripts/weight-budget.json` raised to make `pnpm weight:check` pass, without a written reason | make the change smaller, or ask the person |
| VCP013 | weakened-check | a `virtari-allow` comment, a deleted or loosened test, or a changed rule added to make a check pass | fix the cause, or ask the person |
| VCP019 | weak-error-page | a crash, not-found, no-access, offline or maintenance page that does not fill its window or region, does not sit in its middle, or offers no action; a React application with no `ErrorBoundary` around it | `ErrorPage` with one solid action, inside an `ErrorBoundary`; follow "Error pages" in the design rules |
| VCP020 | redrawn-part | a part inside a screen or a component, such as a search field, a button, a menu, a badge or a shortcut, that is drawn again while Virtari has it; in the Virtari repository, a raw element that `scripts/component-reuse.json` does not list | the existing component, configured with its props; see "Parts count too" |
| VCP021 | covered-text | an icon, a clear button or a unit that lies over the text of a field, or room made for it with hand-set padding | `leftSection` and `clearable` of `InputField`, `InputWrapper` with `InputIcon`, or `InputGroup` with `InputAddon` |
| VCP022 | wrong-record-view | records shown with `Table`, a loop of `Card`s or a hand-made list or board although people sort, search, filter, page, select, edit or reorder them or there can be more than about 50; or `DataTable` for a few fixed rows that are only read | the three questions in "Records: when to use DataTable" |
<!-- virtari-rules:end -->

## Before reporting

- [ ] The ladder step taken is named, and for a new component the five conditions are written out.
- [ ] Every component used is the one the choice table names for that need, also for the parts inside another component.
- [ ] For every set of records the three questions were answered, and the report says why it is a `DataTable`, a `Table` or `Card`s.
- [ ] No file in the Virtari target changed, or the change is one of the two allowed kinds and is listed.
- [ ] No class starts with `vds-` except literal `vds-u-*` utilities, and no selector reaches into a component.
- [ ] Only the components and the one surface mode the work uses were installed.
- [ ] The check for the platform passes with no new exception: `virtari check`, the native check, or `design.audit`.
