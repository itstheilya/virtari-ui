---
name: virtari-native-bottom-nav
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-bottom-nav in a React Native or Expo app. The bar of three to five destinations at the bottom of a phone screen, which becomes a side rail on tablets and a low bar on a phone held sideways, with a mark that slides and can be dragged, badges, an action button and glass."
---

# @virtari-packages/native-bottom-nav

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-bottom-nav`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-bottom-nav`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-bottom-nav`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Give BottomNav the current route as currentPath and each BottomNavItem its href. The matching item is the active one; matchStrategy="startsWith" also matches nested routes, and active on an item wins. href is only compared, so navigate in onPress.
- variant is material (a pill behind the icon), underline (a line along the top edge), floating (a rounded bar with a capsule behind the item) or ios (color and weight only). The first three have a mark that springs between items and can be picked up and dropped on another item, which calls that item's onPress.
- layout="auto" (default) follows the window: a bar on a phone, a rail down the start edge from 600 points wide, and a low bar with each label beside its icon when the window is under 480 points high. layout="bar" keeps the bar everywhere; rail and compact force one.
- Call useBottomNavLayout() in the screen to know which it is, and pad the page for it: the bottom for bar and compact, the start side (80 points plus the safe area) for rail. With position="static" put a rail in a row with the page.
- The bar is a Surface with role navigation, so it follows surfaceStyle. With the glass or liquidGlass mode on the provider it blurs the content behind it; floating over scrolling content is the showcase.
- position="fixed" pins it to the bottom of its parent, so the parent should be the screen. Add bottom padding to the scrolling content so the last rows can clear the bar. position="static" leaves it in the layout.
- safeArea (default true) pads the bar above the home indicator and beside a notch in landscape, lifts a floating bar clear of both, and pads a rail under the status bar.
- useAutoHide() returns hidden and onScroll. Give onScroll to the screen's scroll view with scrollEventThrottle={16} and hidden to BottomNav: the bar slides away going down and returns going up. With reduced motion it stays.
- badge is true for a dot, a number for a count (99+ above 99) or your own node. A count is added to the item's spoken name as "3 unread"; replace the words with badgeLabel.
- BottomNavFab is the one main action, raised out of the bar. Put it between the items and give it a label. In a rail and in a low bar it sits in line.
- With liquidGlass or crystalGlass the material and floating marks rest as a raised, nearly opaque pill as wide as their item, lighter than the bar and with a small shadow, and the current item takes the primary text color (nearly white in dark). They lift into a drop of clear glass, 16 points larger, while held, dragged or on their way after a press. Resting a finger on another item draws it over. underline keeps its line and ios has no mark.

## Known limits and mistakes to avoid

- A screen written for a bottom bar only must either set layout="bar" or pad by useBottomNavLayout(), or on a tablet the rail covers the start of the page.
- BottomNavItem and BottomNavFab must be direct children of BottomNav, because the mark is placed from the measured box of each item.
- An item without a label needs accessibilityLabel.
- After a drag, onPress is called without an event.
- There is no notch behind the action button and no sticky position, unlike the web package. autoHide is the useAutoHide hook, because a native bar cannot watch a scroll view it does not own.
- ios has no mark, so nothing can be dragged there.
- On native the bar is announced as a tab list of tabs. In a browser it is a navigation landmark of links with aria-current.

Related package IDs: `native-tabs`, `native-header`, `native-nav`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
