---
name: virtari-native-breadcrumb
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-breadcrumb in a React Native or Expo app. Trail of links to the levels above the current screen, with a menu for the folded middle."
---

# @virtari-packages/native-breadcrumb

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-breadcrumb`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-breadcrumb`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-breadcrumb`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Give items with label and href, and onNavigate={router.push}. An item can have its own onPress instead. The last item is the current page.
- Set maxItems. 3 keeps the first step, a menu and the current page, which fits a phone. maxItems="auto" decides from the trail's own width: 3 under 480 points, 5 under 840, everything above, so the same screen works on a phone, in a split view and on a tablet. itemsBeforeCollapse and itemsAfterCollapse choose what stays.
- Compose BreadcrumbList, BreadcrumbItem, BreadcrumbLink, BreadcrumbSeparator and BreadcrumbPage when items are not enough.
- Translate currentLabel, ellipsisLabel and accessibilityLabel.

## Known limits and mistakes to avoid

- Most phone screens need a back button, not a breadcrumb. Use it for deep trees such as files, and on tablets.
- A long trail wraps onto a second line. Labels end in an ellipsis after about 18 letters.
- The underline variant is always underlined, because touch has no hover.
- There is no JSON-LD. An app has no search results page.
- An item without href and onPress is plain text, and disabled in the menu.

Related package IDs: `native-header`, `native-nav`, `native-tree-view`, `native-dropdown-menu`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
