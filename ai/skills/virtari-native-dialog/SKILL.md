---
name: virtari-native-dialog
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-dialog in a React Native or Expo app. Modal dialog that stays above the keyboard, with fixed header and footer, a scrolling body and a built-in close button."
---

# @virtari-packages/native-dialog

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-dialog`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-dialog`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-dialog`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose Dialog, DialogTrigger asChild and DialogContent. Content draws its own backdrop and places itself, so there is no DialogPortal or DialogOverlay.
- Always give it a DialogTitle. For a short message put Title, Description and Footer straight into Content. For anything longer use DialogHeader, DialogBody and DialogFooter: the body then scrolls between the other two.
- The dialog shrinks and moves by what a docked keyboard covers, and scrolls the focused field into view. A floating keyboard on an iPad moves nothing.
- size is the widest it may be: sm 384, md 512, lg 768, xl 1024 or full. A phone is narrower than all of them, so there sm mainly means tighter padding. It is never taller than the window less the safe area: a DialogBody scrolls between a fixed header and footer, and without one the whole content scrolls. On a phone on its side it keeps clear of the notch on either side and uses a smaller margin.
- size full fills the window. responsive does the same when the window is at most 640 wide or under 480 high, so on a phone either way up and in a small split view, and is a centred dialog otherwise. A full dialog keeps its content and its close button clear of the notch and the home indicator. It follows the window while it is open.
- Put the main action last in DialogFooter. The buttons stack with the main one on top when the dialog is very narrow or text is enlarged.
- showCloseButton draws the X. Pass closeButtonLabel in the app's language. DialogClose asChild makes any button close it.
- preventCloseOnOutsideClick blocks a tap outside. preventCloseOnEscape blocks Escape, the Android back button and the VoiceOver escape gesture.
- To close after asynchronous work, control open yourself.

## Known limits and mistakes to avoid

- With both prevent props set there must be a visible button that closes it.
- Do not put a ScrollView or a list inside DialogBody. DialogBody already scrolls.
- There is no blurred backdrop: backdrop is default, light or none, and none still blocks the page. Dialogs are always modal.
- For choosing from options or a form on a phone, a bottom Drawer is easier to reach with a thumb.

Related package IDs: `native-alert-dialog`, `native-drawer`, `native-button`, `native-popover`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
