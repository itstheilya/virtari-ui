---
name: virtari-native-avatar
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-avatar in a React Native or Expo app. Round picture of a person with initials as a fallback and stable identity colors."
---

# @virtari-packages/native-avatar

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-avatar`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-avatar`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-avatar`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- fallback is shown as given, so pass the initials yourself. They stay until the picture has loaded, and return when it fails.
- alt is the name that is read, picture or not. Pass alt="" when the name stands next to the avatar.
- color="auto" with a stable colorKey, such as a user id, always gives the same one of eight colors, and the same slot as on the web.
- src takes an address or a bundled picture from require().
- Sizes are 24, 32, 40, 48 and 64 points. They do not follow the control sizes, because an avatar is not a control.
- The circle and its initials grow with the reader's text size, up to twice their size, so enlarged initials are never cut. A width and height in style win.

## Known limits and mistakes to avoid

- Eight colors cannot be unique per person.
- Without alt the initials are read, which is rarely a name.
- Avatar is not pressable. Wrap it in Pressable with a role, a name and the full radius.
- Leave room in a row of avatars for the larger circle at large text sizes: let the row wrap, do not give it a fixed height.

Related package IDs: `native-chip`, `native-badge`, `native-text`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
