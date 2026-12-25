---
name: virtari-native-radio-group
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-radio-group in a React Native or Expo app. One choice out of a few, as radios, cards, pills or a segmented bar with a draggable tile."
---

# @virtari-packages/native-radio-group

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-radio-group`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-radio-group`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-radio-group`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- RadioGroup owns value, defaultValue and onValueChange. Give every RadioGroupItem, RadioField or RadioCard a distinct string value. Null or an empty string means nothing is chosen.
- RadioGroup also carries label, description, error, required, size and orientation. An item's own size, error and disabled win.
- SegmentedRadio is for two to five short choices. It fills the width it is given and splits it equally. The tile can be picked up and dragged to another segment; set draggable={false} inside something that itself pans sideways.
- PillRadio is for a wrapping row of choices. The selected pill has a check mark as well as its color.
- SegmentedRadio and PillRadio have no label of their own. Name them with accessibilityLabel, or put them in a Field.
- RadioCard has the same content props as CheckboxCard. Its children replace the built-in text; give accessibilityLabel then.
- A group's error is a polite live region that is there before the words arrive, for Android and the web, and a new error is announced on iOS.
- With liquidGlass the SegmentedRadio track is glass and a capsule when horizontal, the tile rests as a raised, nearly opaque pill lighter than the track, the other labels are 88% of the text color, and the tile lifts into a drop of clear glass while held, dragged or on its way.

## Known limits and mistakes to avoid

- SegmentedRadioItem must be a direct child of SegmentedRadio, because the tile is placed from the measured box of each segment.
- SegmentedRadio chooses a value. When it changes which panel is shown, use tabs.
- Pressing the selected radio does nothing and onValueChange is not called. Offer a separate None choice when the answer may be empty.
- In a browser every radio is its own Tab stop and Space selects it. There is no arrow-key movement inside a group as on the web package.

Related package IDs: `native-checkbox`, `native-switch`, `native-toggle`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
