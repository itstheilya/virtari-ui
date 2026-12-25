---
name: virtari-native-alert-dialog
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-alert-dialog in a React Native or Expo app. Confirmation that has to be answered, with action and cancel buttons in the right colors."
---

# @virtari-packages/native-alert-dialog

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-alert-dialog`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-alert-dialog`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-alert-dialog`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose AlertDialog, AlertDialogTrigger asChild and AlertDialogContent with Title, Description and Footer. It shares size, animation, intent and layout with Dialog.
- AlertDialogAction and AlertDialogCancel are buttons already. The action takes its color from intent, which defaults to destructive. Pass Button props to change them, or asChild to use your own button.
- Name the action with the verb it performs, such as Delete, and say in the description what is lost.
- A tap outside does nothing. The Android back button and Escape close it, which counts as cancelling.
- Action and Cancel close the dialog after onPress. For work that takes time, control open and use a plain Button with loading, then close it yourself.

## Known limits and mistakes to avoid

- Handle cancelling in onOpenChange(false), not only in AlertDialogCancel, because back also closes it. onOpenChange(false) also runs after the action.
- Do not use it for messages that need no decision. Do not wrap AlertDialogAction around a Button without asChild.

Related package IDs: `native-dialog`, `native-button`, `native-toast`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
