---
name: virtari-native-button
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-button in a React Native or Expo app. Press action with intent colors, five variants, icon slots and a loading state."
---

# @virtari-packages/native-button

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-button`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-button`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-button`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- color says what the action means, variant says how loud it is. The default is primary, solid, md. Use one solid button per view.
- Put icons in leftSection and rightSection and the label in children. Icons take the button's color and size by themselves.
- An icon-only button needs accessibilityLabel. It warns in development without one.
- loading blocks presses, keeps the button's width and is announced as busy. Pass loadingText in the app's language.
- A button stretches in a column like any React Native view. Use alignSelf or a Cluster to let it hug its label, and fullWidth to make it fill a row.
- fullWidth has no maximum, on purpose: the design rules size things by their container, not by the device. On a tablet put the screen's content in a Container or a column of limited width, and the button is as wide as the form above it.
- The label wraps and the button grows taller with enlarged text; it has a minimum height, never a fixed one.
- status="success" swells the button once, draws a check in the leading icon slot (or in place of the icon of an icon-only button) and speaks the button's name. Put what succeeded in the label, such as Saved, and clear the status yourself.
- A label that changes fades in softly. Blur is not drawn on iOS, so the change is opacity and a short rise on every system.
- In liquid glass outline and soft buttons are clear glass whose label keeps the hue of its color, as dark or as light as text (glassInk in native-utils), and soft lays its color in at 38%. Solid keeps its color whole. Ghost and link have no glass. All but ghost and link swell under a press. On a surface that is already glass a button keeps its usual look.
- A held button follows the finger a few points and swings back. In an attached ButtonGroup the bar moves, not the button.

## Known limits and mistakes to avoid

- Do not use variant for danger. Use color="danger".
- Do not add your own press opacity, scale, ripple or drag. The button already gives or swells under the finger, is lit where it was touched and follows a held finger.
- The success check is decoration. A button whose label stays Save says nothing new when it succeeds.
- Outline buttons of different colors look alike in liquid glass, because only the text color is readable on clear glass. Use solid or soft where the color carries meaning.

Related package IDs: `native-button-group`, `native-icons`, `native-copy-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
