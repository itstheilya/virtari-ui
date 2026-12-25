---
name: virtari-native-sidebar
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-sidebar in a React Native or Expo app. Side navigation that is a drawer following the finger on phones, an icon rail on medium windows and a full column on wide ones."
---

# @virtari-packages/native-sidebar

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-sidebar`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-sidebar`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-sidebar`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Wrap the screen in SidebarProvider, with the Sidebar and the page as its children in reading order. A SidebarTrigger anywhere inside then works, and the drawer can be pulled from the screen edge.
- presentation="auto" follows the window, not the device: a drawer under 600 points wide, a rail from 600, the full column from 840. It changes with rotation, split view and an unfolded foldable. Set docked or drawer to force one.
- State survives a change of window: the drawer is out again when the window gets narrow again, and the wide column keeps its own folded state while a medium window starts as a rail. A controlled collapsed wins everywhere.
- The drawer uses open, defaultOpen and onOpenChange. The column uses collapsed, defaultCollapsed and onCollapsedChange. Put them on SidebarProvider, or on Sidebar when there is no provider.
- Drag the inner edge of the column to fold and unfold it. draggable={false} turns that off and the drag that closes the drawer.
- Build it from SidebarHeader, SidebarBody, SidebarSeparator and SidebarFooter. SidebarBody scrolls.
- In a rail SidebarHeader and SidebarFooter have room for one 44 point item. Read useSidebar().collapsed and leave out the rest.
- A Nav inside gets the rail and closes the drawer by itself. For other content call useSidebar().setOpen(false).
- mode="full-height" pads the status bar. Use below-header when a header above already does.

## Known limits and mistakes to avoid

- State props on a Sidebar inside a SidebarProvider are ignored. Give them to the provider.
- Pulling from the edge needs SidebarProvider. It competes with the system's back swipe on Android and with a stack navigator's on iOS. Set edgeWidth={0} on screens that can go back.
- For side="end" place the Sidebar after the page in the provider's row.
- A drawer ignores background and bordered: it is always an overlay surface. It leaves at least 56 points of the page uncovered.
- Always place a SidebarTrigger or another close button in the drawer. Screen-reader users cannot rely on the drag.
- The Ctrl+B shortcut of the web version does not exist.
- When the window crosses 600 points the content moves between the drawer and the column and is mounted again. Keep state that must survive, such as an open submenu, in the app (NavItem open and onOpenChange).

Related package IDs: `native-nav`, `native-header`, `native-drawer`, `native-bottom-nav`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
