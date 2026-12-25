---
name: virtari-native-select
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-select in a React Native or Expo app. Select for one value, Combobox for search and several values, and SelectField for a label, help and error. Short lists open as a menu, long ones as a sheet with search."
---

# @virtari-packages/native-select

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-select`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-select`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-select`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose Select > SelectTrigger > SelectValue, and SelectContent with SelectItem. value, defaultValue and onValueChange belong on Select. size, appearance, loading, clearable and invalid belong on SelectTrigger. An empty string is no selection.
- SelectContent chooses its form from the number of items: up to eight open as a menu under the field, more open as a sheet with search. Force it with presentation="menu" or "sheet", and turn search on or off with searchable.
- In a menu, hold the field, slide to an item and let go. In a compact window the sheet is a bottom sheet that closes when it is pulled down by its top, or by the list once that is at its start. In a medium or expanded window it opens as a popover at the field, and in a short one, such as a phone on its side, as a centred panel that uses the height there is. The title and the close or Done button stay in reach while the list scrolls. Search text, scroll and selection survive a turn of the device.
- Wrap the control in SelectField, or any field that provides FieldContext. The trigger takes its name, hint, error, required, disabled and read-only state from there, and the sheet takes its title. Without a field, pass accessibilityLabel.
- Give SelectItem a textValue when its children are more than text. Search and screen readers use it.
- clearable shows a button while something is selected. It empties the value itself, then calls onClear. The web only calls onClear.
- Combobox takes items with stable value and label strings. Compose ComboboxTrigger and ComboboxContent with ComboboxInput, ComboboxList, ComboboxOptions and ComboboxEmpty. multiple uses an array of values, keeps the sheet open and shows a Done button.
- Search ignores case, accents and the difference between Persian and Arabic letters. Replace it with filter. To search on a server, pass onSearchChange and update items and loading yourself; items are then shown as given.
- ComboboxOptions draws only the rows near the screen, so thousands of items are fine. There is no virtualized prop.
- Translate the built-in words: searchPlaceholder, emptyMessage, closeLabel, doneLabel, clearLabel and removeLabel.
- The search field waits for a tap, so the keyboard does not cover the list at once. Set autoFocus on ComboboxInput when typing is the only sensible start.
- Sheet, useSheetScroll and useSheetMode come from native-primitives and are exported here too. Use them for a picker of your own.
- In liquid glass the trigger is clear glass in every appearance but ghost. A disabled trigger keeps its fill.
- With liquidGlass or crystalGlass the words of the chosen option take the primary hue, next to the check.

## Known limits and mistakes to avoid

- Select keeps every item in memory and does not draw rows on demand. Use Combobox for more than about a hundred items.
- ComboboxOptions expects rows of one height. Rows of different heights still scroll, but the sheet may open a little beside the current choice.
- Fetching, cancelling old requests and required-field checks are up to the app. When results are replaced, keep the chosen item in items, or the field shows its value instead of its label.
- The crosses on chips are for touch. A screen reader removes a chip through the actions of the field.
- There is no name or form prop. React Native has no form submission.

Related package IDs: `native-dropdown-menu`, `native-fieldset`, `native-input`, `native-language-picker`, `native-command`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
