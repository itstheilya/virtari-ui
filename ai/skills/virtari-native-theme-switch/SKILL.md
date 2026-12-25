---
name: virtari-native-theme-switch
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-theme-switch in a React Native or Expo app. Eight animated switches between the light and the dark theme, with the same drawings as on the web."
---

# @virtari-packages/native-theme-switch

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-theme-switch`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-theme-switch`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-theme-switch`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Control it with checked and onCheckedChange, and pass the result to the theme prop of VirtariProvider. checked means dark.
- Pick a look. sky, pill and dial are tracks. morph, eclipse, horizon, bulb and coin are square icon buttons for a header.
- For a wave or another screen transition, install native-theme-transition and pass its function: const transition = useThemeTransition({ effect: "wave" }); <ThemeSwitch transition={transition} checked={dark} onCheckedChange={setDark} />. Without it the theme changes in one step, and Skia is not needed. native-wave has the wave of color as one too: const wave = useThemeWave(); <ThemeSwitch transition={wave} … />.
- The switch turns first and the transition starts THEME_LEAD (240 ms) later, so the person sees that the press was taken. It does this by itself with every transition. For another control, set its own state first and start the transition after THEME_LEAD.
- accessibilityLabel defaults to "Dark mode". Translate it, and keep it the same in both states.
- Save the choice yourself, for example with AsyncStorage, and offer the system setting next to it with a SegmentedControl.

## Known limits and mistakes to avoid

- It does not change the theme by itself. onCheckedChange has to.
- It cannot be dragged. Use Switch for a setting that should follow the finger.

Related package IDs: `native-theme-transition`, `native-wave`, `native-switch`, `native-core`, `native-segmented-control`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
