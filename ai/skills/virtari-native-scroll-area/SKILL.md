---
name: virtari-native-scroll-area
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-scroll-area in a React Native or Expo app. A scrolling region with edge fades, arrow buttons, an end-reached callback, or a marquee that can be dragged and paused."
---

# @virtari-packages/native-scroll-area

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-scroll-area`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-scroll-area`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-scroll-area`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use it for a short row or panel inside a screen. A vertical area needs a height or maxHeight on itself or a parent with one.
- mask fades an edge only while there is more behind it. It paints the page background over the content, so set maskColor to the color of the panel when the area sits on one.
- arrows works on one axis. With arrowPlacement outer the buttons sit beside the content and dim at the end. With inner they float over it and disappear at the end.
- The scrollbar is the system's. It is hidden with mask, arrows or marquee, and with hideScrollbar.
- onEndReached runs once when the end comes within endThreshold, and again after the content has grown.
- marquee drifts, follows a finger that drags or throws it, and always draws a pause button. With reduced motion or a screen reader it becomes a normal scrolling row.
- Use viewportRef and viewportProps to reach the ScrollView. Pass labels in the app's language.

## Known limits and mistakes to avoid

- It draws all children. Use FlatList for long lists.
- maskColor has to be a solid color, so do not use mask on glass.
- Do not put controls in a marquee. The copies that fill the loop are hidden from readers but still react to touch.
- orientation both ignores mask and arrows.
- There is no size, type, drag or wheelToHorizontal: the finger always drags and the system draws the bar.

Related package IDs: `native-carousel`, `native-layout`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
