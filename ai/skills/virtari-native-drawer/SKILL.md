---
name: virtari-native-drawer
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-drawer in a React Native or Expo app. Panel from any edge that follows the finger, with snap points, a scrolling body that hands over to the drag, and keyboard avoidance."
---

# @virtari-packages/native-drawer

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-drawer`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-drawer`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-drawer`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose Drawer, DrawerTrigger asChild and DrawerContent with DrawerHeader, DrawerTitle, DrawerDescription, DrawerBody and DrawerFooter. Bottom is the default. left and right swap sides in right-to-left.
- A bottom or top drawer hugs its content. sizeMode full takes all the room and size sets a length, as points or as a share of the room up to 1. A bottom or top drawer is at most 640 wide and centered in a wider window. A left or right drawer that names no size is a third of the window, between 288 and 448 points, and keeps its content clear of a notch on its side.
- snapPoints lists the heights it can rest at, such as [0.5, 1] or [96, 1]. Values up to 1 are shares of the room on screen, larger ones are points. It opens at the last one unless defaultSnapPoint says otherwise. The footer stays in view at every height.
- Dragging works anywhere on the drawer. In DrawerBody a pull first raises the drawer to its full height, then scrolls, and at the top of the content it lowers the drawer again.
- The handle is drawn for you on top and bottom drawers. With several snap points it is a button that moves between them, for people who cannot drag. Translate handleLabel and closeLabel on DrawerContent.
- offset floats the drawer away from the edges with all corners round.
- dismissible false stops dragging, tapping outside and back from closing it. DrawerClose still works, so include one. modal false leaves the page behind usable, for a player or a map sheet.
- When a docked keyboard opens the drawer moves above it and goes to its largest snap point. A floating keyboard on an iPad moves nothing.

## Known limits and mistakes to avoid

- A FlatList, map or canvas inside the drawer competes with the drag. Put it in DrawerContent without DrawerBody and set dragHandleOnly.
- There is no DrawerHandle, DrawerOverlay, openStates, minimized stage or scaleBackground. Use indicator, and snapPoints with modal false.
- Snap points on a left or right drawer change its width while dragging, so text reflows. Prefer one size there.
- DrawerClose also closes the nearest Dialog when it is used inside one, and DialogClose the nearest Drawer.

Related package IDs: `native-dialog`, `native-popover`, `native-select`, `native-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
