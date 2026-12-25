---
name: virtari-native-number-input
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-number-input in a React Native or Expo app. Number field with plus and minus buttons that repeat while held, optional sideways drag, limits and local digits."
---

# @virtari-packages/native-number-input

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-number-input`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-number-input`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-number-input`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- value and onChange use number or undefined. undefined is an empty field, and passing the value prop at all, even as undefined, makes the field controlled. Drafts such as - and 1. stay as typed.
- Set min, max, step and precision. step defaults to 1. clampOnBlur is on by default and brings a typed number into range when the field is left. Buttons, drags and arrow keys never leave the range.
- stepper="inline" is the default: minus before the number, plus after it, both the full height of the field. stepper="end" puts both after a number that starts at the leading edge. The web's stacked chevrons do not exist here, because each would be half a finger high.
- Holding a button waits, repeats, then repeats faster. scrub lets the number be dragged sideways, 10 points per step, until it is tapped for typing. Use scrub for values people tune by eye, and keep the buttons as the way in for everyone else.
- locale, such as fa or de, decides which digits and decimal mark are shown. Persian, Arabic and Latin digits can be typed whatever it is. Without a locale a typed comma counts as the decimal mark.
- The keyboard follows the limits: a number pad when min is 0 or more and precision is 0, a decimal pad when min is 0 or more, and a keyboard with a minus sign otherwise. Set min={0} and precision={0} for a count.
- Pass formatValue so a screen reader says "3 guests" instead of "3", and incrementLabel and decrementLabel in the app's language.

## Known limits and mistakes to avoid

- onChange receives the number, not an event.
- Do not treat clamping as validation. While the field is being typed in, onChange can report a number outside min and max.
- The number is shown without thousands separators. Pasted ones are understood and removed.
- There is no NumberInputField. Put NumberInput inside a Field, which gives it its label, hint and error.

Related package IDs: `native-fieldset`, `native-input`, `native-slider`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
