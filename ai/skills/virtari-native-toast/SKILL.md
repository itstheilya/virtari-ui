---
name: virtari-native-toast
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-toast in a React Native or Expo app. Short messages above the app that can be swiped away, stacked, updated by a promise and answered with an action."
---

# @virtari-packages/native-toast

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-toast`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-toast`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-toast`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Put one Toaster near the root, inside VirtariProvider, and call toast.success, error, warning, info, loading or message with (title, description?, options?) from anywhere. toast({ title, type }) takes everything in one object. All return an id.
- toast.promise(promise, { loading, success, error }) turns one toast from loading into its result. The promise it returns still rejects, so handle that.
- toast.undo, confirm, withAction and withActions add buttons. An action is { label, onPress, variant, closeOnPress }.
- Time on screen: 4 seconds, 8 for an error, 10 with an action, and loading or confirm until they are answered. duration on a toast overrides it, and 0 keeps it.
- The time stops while a finger is on a toast, while the stack is open and while a screen reader is on.
- People swipe a toast toward the edge it came from, or sideways. In the middle of the window it leaves either way. At a side of a wider window it leaves by that side only and gives a little the other way. A tap on a stack opens it, and it folds up again after 8 seconds without a touch.
- In a compact window, under 600 points wide, a toast is as wide as the window and every position is the middle. In a wider one, a tablet or a phone on its side, toasts are at most 420 wide and left and right in position mean start and end. They keep clear of the status bar, the home indicator and a notch on either side, and bottom toasts stay above a docked keyboard.
- Every toast is announced with its type, title and description. Pass closeLabel, label and typeLabels in the app's language, and undoLabel or confirmLabel with those helpers.

## Known limits and mistakes to avoid

- Do not put the only copy of something important in a toast. Use native-alert on the page or native-alert-dialog for a decision.
- toast.confirm does not block the screen or hold focus.
- Two Toasters show the same messages twice, because there is one store.
- While a dialog is open, VoiceOver stays inside it. It hears the toast but cannot reach its button.
- Keyboard focus on a toast does not stop its time. Give an important one duration: 0.
- The web's low-level parts, hotkey and pauseMode do not exist here, and onClick is onPress.

Related package IDs: `native-alert`, `native-alert-dialog`, `native-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
