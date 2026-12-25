---
name: virtari-native-collapsible
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-collapsible in a React Native or Expo app. One region that opens and closes in place, with a trigger that announces its state."
---

# @virtari-packages/native-collapsible

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-collapsible`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-collapsible`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-collapsible`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose Collapsible with CollapsibleTrigger and CollapsibleContent. Use open and onOpenChange to control it, or defaultOpen for a first value.
- The trigger has no look of its own. Use asChild with one Virtari Button.
- Closed content is unmounted. Pass forceMount to CollapsibleContent to keep the state of what is inside.
- The height moves on a spring and follows content that grows while open. Closing is shorter and does not bounce.

## Known limits and mistakes to avoid

- There is no size, color or variant. Use native-accordion for a styled group.
- The content is clipped at its edges while it moves and afterwards. Give focusable items inside a little padding so their focus ring is not cut.

Related package IDs: `native-accordion`, `native-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
