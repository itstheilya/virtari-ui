---
name: virtari-native-tooltip
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-tooltip in a React Native or Expo app. Short extra words about a control: hold it, hover it or focus it."
---

# @virtari-packages/native-tooltip

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-tooltip`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-tooltip`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-tooltip`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose Tooltip, TooltipTrigger asChild and TooltipContent. TooltipProvider is optional and sets the delays for everything inside.
- On touch it opens on a long press and stays until the next tap. With a mouse or a trackpad it opens after delayDuration, 300 milliseconds, and with a keyboard on focus. It is placed again when the window changes while it is open.
- Screen readers read the words as the trigger's hint without opening anything. Set hint when the content is not plain text. An icon button still needs its own accessibilityLabel.
- variant is default, inverted, info, success, warning or danger, size is sm, md or lg, and arrow draws a pointer.
- side is top, bottom, start or end, and it moves when there is no room.

## Known limits and mistakes to avoid

- Most people on a phone never find a long press. Do not put anything there that they need. Use visible help text instead.
- Do not put buttons or links in it. Use Popover.
- It takes over onLongPress on its trigger, so do not use it on something with its own long-press action.
- A disabled trigger cannot open it.
- Hover comes from the hover events of Pressable. A browser always sends them. On an iPad or an Android tablet with a mouse they depend on the pointer events of the React Native version in use, so keep the long press and the focus path working and never rely on hover alone.

Related package IDs: `native-popover`, `native-button`, `native-kbd`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
