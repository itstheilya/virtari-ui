---
name: virtari-native-spinner
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-spinner in a React Native or Expo app. Activity of unknown length in six shapes, five sizes and three speeds."
---

# @virtari-packages/native-spinner

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-spinner`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-spinner`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-spinner`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- variant is ring, segments, dots, bars, ripple or orbit. The default is a primary ring in md.
- label is read and defaults to "Loading". Pass it in the app's language, or "" when words next to the spinner say the same.
- color="current" takes the color of the control it sits in.
- With reduced motion the shape stands still and breathes, so it still reads as working.
- A named spinner is a polite live region on Android and the web, and on iOS its label is announced when it appears, queued behind whatever is being read.

## Known limits and mistakes to avoid

- Use Progress when you know how much is done, and Skeleton when you know what will appear.
- Button has its own loading state. Do not put a Spinner in it.
- Many named spinners appearing together are announced one after another. Give all but one of them label="".

Related package IDs: `native-progress`, `native-skeleton`, `native-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
