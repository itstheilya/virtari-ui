---
name: virtari-native-stepper
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-stepper in a React Native or Expo app. Progress through a few numbered steps, across or down, with a status every step says aloud."
---

# @virtari-packages/native-stepper

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-stepper`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-stepper`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-stepper`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Stepper takes activeStep, counted from 0, and StepperStep children with a label and an optional description. Steps before it are complete, it is active, the rest are pending. Pass the number of steps when all are done.
- Set status="error" on a step that failed. It shows a cross and says Error.
- Each step is announced as its label, its status and its description. Replace the status words with statusLabels, in the app's language.
- orientation="vertical" suits a phone when steps have descriptions or content: a step's children render under its description. Horizontal fits three or four short labels.
- collapseAt turns a horizontal stepper vertical when its own width is under that many points, so one screen serves a phone, a split view and a tablet. Allow about 80 points per step: collapseAt={480} for six steps.
- variant is default, soft, outlined, minimal or cards. tone is primary, neutral or an intent. size is sm, md or lg. line is solid or dashed.
- When activeStep changes, progress crosses the steps in order: a line fills, then the step at its end lights up, in at most 360 ms. Going back is twice as fast.
- animation (none, fade, slide, scale) is how the steps arrive when the stepper first appears. indicator replaces the number, check or cross of one step.

## Known limits and mistakes to avoid

- Steps are not pressable. To let people jump back, put your own buttons in the step's children.
- StepperStep must be a direct child of Stepper, which numbers the steps.
- There is no pulse animation and no gradient line, unlike the web package. Nothing here moves by itself.
- Horizontal steps share the width equally and long labels wrap. With more than four steps set collapseAt, or use vertical.

Related package IDs: `native-progress`, `native-tabs`, `native-timeline`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
