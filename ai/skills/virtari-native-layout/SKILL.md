---
name: virtari-native-layout
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-layout in a React Native or Expo app. Page and flow primitives: Section, Main, Row, Col, Container, Stack, Cluster, Grid, Sidebar and Center."
---

# @virtari-packages/native-layout

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-layout`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-layout`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-layout`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Build a screen as Main, then Section, then Row and Col. Use Stack for things under one another, Cluster for things side by side that wrap, Grid for equal cards, Sidebar for a side column that stacks by itself.
- Row is a 12 column grid. Set span for a phone and spanSm, spanMd, spanLg, spanXl for windows from 640, 768, 1024 and 1280 points. A width that is not set takes the nearest smaller one. A Col without span is one column, so give every Col a span or set cols.
- Spans follow the window width, so they also react to rotation and split screen. Row container makes them follow the row's own width instead, with the same 640, 768, 1024 and 1280 steps. Use it for a row inside a side column, a card or a split pane on a tablet.
- Before a container row is measured it takes the width its parents imply: the window, narrowed by the Section, Container, Center and Col around it. In those the first frame is already right; under a parent with its own fixed width it corrects itself after one layout.
- Section on a phone usually wants padding="sm" and gutter="sm". The defaults are the web's 64 and 24 points.
- Section background="emphasis" flips the color scheme of everything inside, so text and buttons keep their contrast without extra props.
- Sizes are numbers of points or percentages: minItemWidth={160}, minColWidth={160}, sideWidth={240}, basis="50%". CSS units do not exist here.
- In a grid, direct children stretch to the tallest one in their line. They receive a style prop for that, so a custom component has to pass style on to its outer view.
- order changes the drawn order and the reading order together.

## Known limits and mistakes to avoid

- Col must be a direct child of Row, or sit in a fragment. A component that returns a Col counts as one column.
- Do not put a list of unknown length in Grid or Row autoFit. They draw every child at once. Use FlatList with numColumns.
- None of these scroll. Put a ScrollView around Main.
- Do not add margins between children. Use gap.
- This Sidebar is a layout split. The app's side navigation is native-sidebar.
- Row container needs the row to be as wide as its parent, which it is by default. Do not give it a width from its content.

Related package IDs: `native-card`, `native-scroll-area`, `native-separator`, `native-sidebar`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
