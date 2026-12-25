---
name: virtari-native-color-picker
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-color-picker in a React Native or Expo app. Color and gradient editor with a draggable area, sliders, value fields and swatches."
---

# @virtari-packages/native-color-picker

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-color-picker`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-color-picker`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-color-picker`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- value and defaultValue take hex, rgb(), hsl(), oklch(), a linear or radial gradient, or a ColorPickerValue. onValueChange gives the CSS string and the structured detail, on every move of a finger.
- onValueCommit runs when a finger lets go and after a press or an edit. Save, or rebuild a theme, there.
- mode is solid, gradient or both. Use mode="solid" and allowAlpha={false} for a brand color. allowedTypes narrows it further.
- format is hex, rgb, hsl, hsb or oklch. formats limits the switch, and a single format hides it. The hex field also accepts a pasted CSS color in any of the supported notations.
- Give swatches names a screen reader can say: { color: "#7C3AED", label: "Violet" }. A plain string is announced as its hex.
- Paint a picked gradient with ColorFill. A native view cannot take a CSS gradient string as its background color.
- Every area, slider and gradient pin is an adjustable. Screen reader increment and decrement move it by 5. On web the arrow keys move by 1 and Page Up and Page Down by 10.
- In gradient mode, press the bar to add a stop, drag a pin to move it, and edit the chosen stop in the same color editor below. There is no popover per stop.
- Translate with labels. One-letter captions are the first letter of each label.
- The picker is an editor, not an overlay. To open it from a button, put a flat one in a Popover: <PopoverContent size="lg" matchWidth contentStyle={{ padding: theme.space[3] }}><ColorPicker appearance="flat" /></PopoverContent>. It opens at the trigger in every window and scrolls when the window is low.
- It fills the width it is given up to 400 points, so it fits a narrow column on a tablet as well as a phone.

## Known limits and mistakes to avoid

- Different from the web on purpose: no angular (conic) gradients, code view or eyedropper. The type and format selects are draggable segments.
- CSS color names such as tomato are not parsed.
- The center and shape of a radial gradient come from the value and are kept, but there is no control for them. A repeating gradient keeps its flag and is previewed without repeating.
- Chroma outside sRGB is lowered to what the screen can show, so a typed oklch value can come back changed when you leave the field.
- A picked color says nothing about contrast. Use createBrand or contrastRatio from native-color-engine.
- Inside a glass popover the type and format segments keep their filled track: glass is not drawn on glass. Their selection still lifts into the lens.

Related package IDs: `native-color-engine`, `native-button`, `native-core`, `native-popover`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
