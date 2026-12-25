---
name: virtari-native-timeline
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-timeline in a React Native or Expo app. Events in order along a line, vertical or horizontal, with status marks, cards, badges and times."
---

# @virtari-packages/native-timeline

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-timeline`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-timeline`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-timeline`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose TimelineItem from TimelineIndicator, TimelineConnector and TimelineContent, with TimelineOppositeContent if you need it. Inside the content use TimelineTitle, TimelineDescription, TimelineMeta, TimelineMedia, TimelineBadge and TimelineTime, or a TimelineCard around them.
- status is complete, active, pending, error or warning. It picks the color, draws a sign in an indicator without children and is spoken. Leave it out for a plain history. tone changes only the color.
- Pass statusLabels on Timeline in the app's language.
- align center and alternate put content on both sides while the timeline itself is at least 768 points wide. Narrower, on a phone or in a side column of a tablet, they are drawn like start, with the opposite content above the content. It follows rotation and split view.
- A horizontal timeline scrolls, with steps at least 160 points wide.
- Give an item onPress to make all of it one button. It replaces the web's interactive.
- effect pulse, ping and spotlight play for about five seconds and then rest as a still ring. Reduced motion shows the ring at once.

## Known limits and mistakes to avoid

- The parts must be direct children of TimelineItem, and items direct children of Timeline, because the layout reads them by type.
- Do not put buttons inside an item that has onPress. A screen reader reaches only the item.
- A timeline does not work out states or dates. For steps the user moves through use native-stepper.

Related package IDs: `native-stepper`, `native-card`, `native-badge`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
