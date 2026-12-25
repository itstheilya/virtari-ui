---
name: virtari-native-label
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-label in a React Native or Expo app. Text that names a control, with a required marker and press-to-focus."
---

# @virtari-packages/native-label

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-label`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-label`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-label`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Field, the *Field components and FormLabel already render a Label. Use Label by itself only for a hand-built layout.
- required adds the marker (requiredIndicator, default *). The marker is hidden from screen readers and the label is announced by its words only.
- Inside a LabelScope a press on the label focuses the control that called useLabelTarget(focus). Field and FormItem are LabelScopes; Input and Textarea are targets. Outside a scope pass onPress yourself.
- A control of your own joins in with useLabelTarget(() => ref.current?.focus()).
- disabled and invalid change the ink. Inside a Field the label follows the field's disabled state; required and invalid are passed by Field, not read from context.

## Known limits and mistakes to avoid

- A Label does not name a control for screen readers by position. Give the control accessibilityLabel, or put both in a Field, which does it.
- The label is a Text with onPress, not a Pressable: focusing by label is a pointer shortcut, so it has no button role and no 44 point target.
- There is no htmlFor. The relation is the surrounding LabelScope, and the first registered control gets the focus.

Related package IDs: `native-fieldset`, `native-form`, `native-input`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
