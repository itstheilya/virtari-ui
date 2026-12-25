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

| ID | Fails on | Do instead | Checked by |
| --- | --- | --- | --- |
| VCP001 | interface built without first searching the choice table, the component list or `virtari list` | search first, and name in the report what was searched for | review |
| VCP002 | an existing component rebuilt from markup, `View`s or shapes | install the component and use it | review |
| VCP003 | a component used for a need that the choice table gives to another one, such as `Dialog` for a destructive confirmation or `Tooltip` with a button inside | use the component in the table's middle column | review |
| VCP004 | a new component for which one of the five conditions does not hold | go back up the ladder: configure, compose or wrap | review |
| VCP005 | a new component that differs from an existing one only in look | a prop, a variant or a theme setting | review |
| VCP006 | an application's own component created inside the Virtari target, or named like a Virtari component | the application's own component folder and a name that says what it is for | review |
| VCP007 | installed Virtari source edited to change color, spacing, size, radius, shadow, type or motion | props, theme attributes or semantic tokens | review |
| VCP008 | installed Virtari source edited without a defect or a request from the person, or without the changed files listed in the report | make only the two allowed kinds of edit, run `virtari diff`, and report the files | review |
| VCP009 | application CSS that selects a component's internal classes, parts or state attributes, or `className` or `style` on a component that changes its look | props, parts, theme attributes, tokens | review |
| VCP010 | an application class, token or component name that starts with `vds-` or `--vds-` | the application's own prefix | review |
| VCP011 | a new component without its states, keyboard support, accessible name, right-to-left, reduced motion or narrow-width behavior | add what is missing before reporting the work as done | review |
| VCP012 | a dialog, drawer or alert dialog opened from another one | steps inside one dialog, or a full page | review |
| VCP014 | the whole collection installed, or a component installed that no screen uses | `virtari add <item>` for each need, when it arises | review |
| VCP015 | more than one surface mode installed in an application whose users cannot switch modes | install the one mode the application uses | review |
| VCP016 | a component that imports a surface mode, or a selector or branch on a mode's name inside a component | read the shared surface, field and control roles | review |
| VCP017 | a heavy dependency or mode-only code added to `tokens`, `core`, `utils` or `primitives`, or a heavy part imported at the top of a common component | the mode's own package, or load it on demand | review |
| VCP018 | a limit in `scripts/weight-budget.json` raised to make `pnpm weight:check` pass, without a written reason | make the change smaller, or ask the person | review |
| VCP013 | a `virtari-allow` comment, a deleted or loosened test, or a changed rule added to make a check pass | fix the cause, or ask the person | review |
| VCP019 | a crash, not-found, no-access, offline or maintenance page that does not fill its window or region, does not sit in its middle, or offers no action; a React application with no `ErrorBoundary` around it | `ErrorPage` with one solid action, inside an `ErrorBoundary`; follow "Error pages" in the design rules | review |
| VCP020 | a part inside a screen or a component, such as a search field, a button, a menu, a badge or a shortcut, that is drawn again while Virtari has it; in the Virtari repository, a raw element that `scripts/component-reuse.json` does not list | the existing component, configured with its props; see "Parts count too" | review |
| VCP021 | an icon, a clear button or a unit that lies over the text of a field, or room made for it with hand-set padding | `leftSection` and `clearable` of `InputField`, `InputWrapper` with `InputIcon`, or `InputGroup` with `InputAddon` | review |
| VCP022 | records shown with `Table`, a loop of `Card`s or a hand-made list or board although people sort, search, filter, page, select, edit or reorder them or there can be more than about 50; or `DataTable` for a few fixed rows that are only read | the three questions in "Records: when to use DataTable" | review |

## Before reporting

- [ ] The ladder step is named; for a new component the five conditions are written out.
- [ ] Every component is the one the table names for that need, also for the parts inside another component.
- [ ] Every set of records is a `DataTable`, a `Table` or `Card`s for the reason the three questions give.
- [ ] In the Virtari repository, `pnpm reuse:check` passes, and every new entry in `scripts/component-reuse.json` is named with its reason.
- [ ] No file in the Virtari target changed, or the change is allowed and listed.
- [ ] No selector reaches into a component and no own name starts with `vds-`.
- [ ] Only the components and the one surface mode the work uses were installed.
- [ ] The check for the platform passes with no new exception.
