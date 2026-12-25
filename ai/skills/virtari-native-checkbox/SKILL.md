---
name: virtari-native-checkbox
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-checkbox in a React Native or Expo app. Independent choices as bare boxes, labeled rows, cards and pills."
---

# @virtari-packages/native-checkbox

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-checkbox`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-checkbox`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-checkbox`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use CheckboxField for a label with help text and CheckboxCard for a selectable panel. The whole row or card is one checkbox, so any part of it takes the press.
- State is checked, defaultChecked and onCheckedChange. `indeterminate` is for a parent of a partly chosen list, and a press turns it into true.
- CheckboxGroup supplies label, description, error, required and orientation, and passes disabled and the error state down. A checkbox's own disabled or error wins, including disabled={false}. Each checkbox keeps its own value.
- CheckboxCard takes label, description, trailing and badge. Giving it an icon switches it to the centered icon-grid layout; set layout to override that. Put cards side by side in a row and give each style={{ flex: 1 }}.
- PillCheckbox holds PillCheckboxItem children for filters. The check slides in without changing the pill's width, so neighbors do not move. Name the group with accessibilityLabel.
- Name and hint come from the words in label, description, trailing and badge. Set accessibilityLabel or accessibilityHint when those are custom components whose text cannot be read, and translate requiredLabel, which is spoken in place of the asterisk.
- A group's error is a polite live region that is there before the words arrive, for Android and the web, and a new error is announced on iOS.
- In liquid glass a card is a sheet of glass. A chosen card lays the primary color in at 16% with its outline and its check, and its description and badge take the text color. A chosen PillCheckbox is filled with the primary color.

## Known limits and mistakes to avoid

- CheckboxGroup.required only marks and announces the group. Check the rule yourself and pass the message as error.
- A bare Checkbox has no visible label. Give it accessibilityLabel or put it in a Field; its 14 to 22 point box gets a finger-sized hit area, so leave space around it.
- There is no name or form serialization on native. Keep the values in state.
- ChoiceRow, ChoiceCard, ChoiceChip and ChoiceGroupFrame are exported for native-radio-group. Use the checkbox and radio components in application code.

Related package IDs: `native-radio-group`, `native-switch`, `native-toggle`, `native-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
