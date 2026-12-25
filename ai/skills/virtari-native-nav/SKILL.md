---
name: virtari-native-nav
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-nav in a React Native or Expo app. Navigation landmark with links, groups, badges and submenus that unfold in place, open as a popover, or shrink to an icon rail."
---

# @virtari-packages/native-nav

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-nav`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-nav`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-nav`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- It knows no router. Give Nav currentPath and onNavigate={router.push}, and each NavItem an href. Or give an item onPress and active.
- For a router's own link component, wrap ours: <Link href="/a" asChild><NavLink>…</NavLink></Link>. NavLink also takes asChild.
- Use the props of NavItem (label, icon, badge, submenu) for ordinary items, and NavLink, NavTrigger and NavSubmenu as children for anything else.
- Vertical navigation unfolds submenus in place, horizontal navigation opens them as a popover. Change it with submenu on Nav or submenuMode on one item.
- Inside a native-sidebar, Nav becomes a rail by itself and closes the drawer after a link was followed. Outside one, set collapsed.
- In a rail the label and badge are still read out, a badge shows as a dot, and submenus open beside the icon with the label as heading.
- NavMega shows as many of its columns as fit, usually two on a phone.
- The underline, reveal, dot and tab variants mark the current item with a line or dot and are made for horizontal navigation.
- With liquidGlass or crystalGlass the current page is filled with the primary color in the ghost, filled and pill variants, because a tint is too faint beside glass.

## Known limits and mistakes to avoid

- There is no hover on touch, so what the web variants show on hover appears under the finger. filled shows a quiet block at rest.
- NavKbd and keyboard shortcuts are left out.
- A label is one line and ends in an ellipsis.
- Horizontal navigation scrolls sideways, but does not bring the current item into view.
- Lists inside a popover always unfold in place and use the ghost variant. There is no popover out of a popover.
- An icon rail shows no tooltip. Use icons people know.
- For switching views on one screen use native-tabs, and for three to five top-level places on a phone use native-bottom-nav.

Related package IDs: `native-sidebar`, `native-header`, `native-tabs`, `native-bottom-nav`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
