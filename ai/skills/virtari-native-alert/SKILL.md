---
name: virtari-native-alert
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-alert in a React Native or Expo app. Message in the page about something that happened, in four severities."
---

# @virtari-packages/native-alert

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-alert`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-alert`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-alert`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose AlertIcon, AlertContent, AlertTitle, AlertDescription and AlertClose. AlertIcon brings the icon of the severity, so it needs no children.
- variant is info, success, warning or danger; appearance is soft, solid or outline.
- It is announced when it appears. Danger interrupts and the others wait their turn. Set live="off" for a notice that is simply part of the page.
- severityLabel is the word read with the icon. Pass it in the app's language, and accessibilityLabel on AlertClose too.
- Drive it with open to let it fold in and out while the content below follows. Without open it is simply there.
- AlertTitle is plain strong text. Give it a level only when the alert belongs in the screen's outline.
- AlertActions holds the buttons that answer the alert. They sit on a row of their own under the words while the alert is narrower than 480 points and beside the words once it is wider, by the alert's own width. Write it after AlertContent; AlertClose stays in the first row's corner either way.

## Known limits and mistakes to avoid

- Always include AlertIcon. Without it the severity is color alone.
- AlertClose is only a button. Set open to false in its onPress.
- The gap of a parent stays until the alert has closed. For a seamless close, use a margin on what follows instead.
- On iOS the announcement is made from the words in the children of Alert. Words inside your own components are not included.
- AlertActions must be a direct child of Alert. Buttons inside it keep their state when it moves.
- Android and the web announce through the live region of the alert (accessibilityLiveRegion, role alert or status), iOS through an announcement. Both are set, so nothing more is needed.

Related package IDs: `native-button`, `native-icons`, `native-empty-state`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
