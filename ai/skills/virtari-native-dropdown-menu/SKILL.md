---
name: virtari-native-dropdown-menu
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-dropdown-menu in a React Native or Expo app. Menu of actions that grows out of its trigger, with submenus, checkbox and radio items, and slide-to-choose."
---

# @virtari-packages/native-dropdown-menu

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-dropdown-menu`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-dropdown-menu`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-dropdown-menu`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose DropdownMenu > DropdownMenuTrigger asChild around a Button, then DropdownMenuContent with DropdownMenuItem, Label, Separator and Group. Content draws itself above the page, so it needs no portal.
- A tap opens the menu. Holding the trigger opens it too, and the same finger can slide to an item and let go to choose it. An open menu that fits the screen also lets a finger slide between rows. This works without any setup.
- Use onSelect for the action. The menu then closes. Set closeOnSelect={false} on items that are often changed together, such as filters. This replaces the web's event.preventDefault().
- DropdownMenuCheckboxItem takes checked and onCheckedChange. DropdownMenuRadioGroup takes value and onValueChange, with DropdownMenuRadioItem value inside. The check sits at the end of the row, so labels stay aligned.
- Use color="danger" for actions that are hard to undo, and say what is deleted in the words. Put them last, after a separator.
- DropdownMenuSub unfolds inside the menu, because a phone has no room beside it. A held finger that rests on the row opens it. Use one level at most.
- Put icons in leftSection and short hints in rightSection. They take the row's color and size.
- The menu flips to the side with more room, stays inside the safe area and above a docked keyboard, and scrolls when it is taller than the room. It is placed again when the device turns while it is open. Android back and Escape close it, and focus returns to the trigger. align="end" suits a trigger at the end of a row.
- A chosen radio or checkbox row has a check. With liquidGlass or crystalGlass its words take the primary hue too.

## Known limits and mistakes to avoid

- Do not use a menu for a form value. Use native-select.
- An icon-only trigger needs accessibilityLabel.
- While a menu is long enough to scroll, a drag inside it scrolls. Sliding from the trigger still works for the rows in view, and does not scroll by itself.
- A held finger does not open the menu while a surrounding list is already scrolling: the finger must rest for about a fifth of a second first.

Related package IDs: `native-button`, `native-select`, `native-popover`, `native-command`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
