---
name: virtari-native-tag-input
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-tag-input in a React Native or Expo app. Text field that turns words into removable tags, with paste, validation and spoken feedback."
---

# @virtari-packages/native-tag-input

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-tag-input`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-tag-input`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-tag-input`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use value or defaultValue with onChange, which receives the whole new list. Return, a delimiter, or leaving the field adds what was typed. Delimiters are the Latin and the Persian comma by default.
- Pasting a list adds every item in one change.
- validate returns true, or a message that says what is wrong. A refused tag stays in the field. onInvalidTag reports it with the reason duplicate, limit or invalid. Show that as the error of the surrounding Field.
- A duplicate makes the tag that is already there pulse. Any other refusal shakes the field. Every addition, removal and refusal is announced; translate the words with labels.
- With maxTags, say the limit in the field's hint, such as 2 of 5.
- Backspace in an empty field removes the last tag. Return on an empty field closes the keyboard.
- Set keyboardType and autoCapitalize for what is being entered, such as an email address.

## Known limits and mistakes to avoid

- The field does not suggest anything. Use a multiple Combobox when the choices are known.
- The component shows no error text of its own.
- Autocorrect is off by default so it does not change a tag. Turn it on with autoCorrect for ordinary words.
- Tags cannot be edited or reordered in place.

Related package IDs: `native-chip`, `native-fieldset`, `native-select`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
