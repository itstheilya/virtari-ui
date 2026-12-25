---
name: virtari-native-card
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-card in a React Native or Expo app. Surface for one group of content, with header, content and footer sections and concentric nested corners."
---

# @virtari-packages/native-card

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-card`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-card`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-card`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use CardHeader, CardTitle, CardDescription, CardContent and CardFooter. Sections pad themselves. A card without sections pads its children.
- variant="surface" follows the theme's surface style, glass included. outline, soft and ghost are always solid or clear.
- With onPress the whole card is one button that springs and lights under the finger. Give it accessibilityLabel when its text is long.
- A card inside a card takes the outer radius less the padding between them, never under the theme's xs radius, and steps one tone away. It does not blur again on glass.
- Children between sections, such as a picture, run edge to edge and are clipped to the corners.
- CardTitle is a level 3 heading. Set level to fit the screen. Its size follows the card.
- CardTitle and CardDescription stop at about 70 characters (630 points), so a card across a tablet keeps readable lines. Centred or end-aligned text keeps the full width, and maxWidth in style changes the limit. Your own Text in a card is not limited: put long prose in a Center or give it a maxWidth.
- The card takes the width of its parent. For cards side by side on a tablet use Grid minItemWidth or Row with Col spans; do not give cards a fixed width.

## Known limits and mistakes to avoid

- Sections must be direct children of Card, or inside a fragment. A section wrapped in your own component is not recognized, and gets the plain padding of the card.
- Do not put buttons inside a pressable card. Screen readers cannot reach them.
- The nested radius counts the card's own padding. If you add more padding around an inner card, pass style={{ borderRadius }} yourself.

Related package IDs: `native-text`, `native-button`, `native-separator`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
