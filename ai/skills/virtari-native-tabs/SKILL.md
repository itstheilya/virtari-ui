---
name: virtari-native-tabs
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-tabs in a React Native or Expo app. Tabs with nine looks, an indicator that travels on a spring and can be dragged, a list that scrolls, and panels that swipe."
---

# @virtari-packages/native-tabs

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-tabs`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-tabs`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-tabs`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Tabs owns value, defaultValue and onValueChange. Give every TabsTrigger and its TabsContent the same string value.
- TabsList takes variant (underline, line, pills, segmented, boxed, bordered, solid, soft, ghost), size and fullWidth. The default is underline, md. fullWidth gives every tab an equal share of the row.
- In every variant the indicator springs to the selected tab and can be picked up and dragged to another one, in both orientations. Disabled tabs are skipped. Turn it off with draggable={false}.
- A horizontal list scrolls by itself when the tabs do not fit, and brings the selected tab into view. A drag that starts on the selected tab moves the indicator and scrolls the list as it nears the edge; a drag that starts anywhere else scrolls. After a rotation or a split it brings the selected tab into view again.
- Wrap the TabsContent children in TabsPanels to lay them out as pages. The pages follow a finger, the indicator moves with the drag, and letting go past swipeThreshold or with a flick selects the next tab. mountStrategy="adjacent" mounts only the open page and its neighbours.
- Without TabsPanels, swipeable on Tabs lets a sideways swipe on the open panel change tab. The panel gives up to swipeMaxOffset points and the next one arrives from the side its tab is on.
- orientation="vertical" puts the list beside the panels. collapseAt turns it back to horizontal when Tabs is narrower than that many points.
- Put icons in the trigger's children, before or after the words. They take the label's color and the size of the list.
- Name the list with accessibilityLabel. Triggers are announced as tabs with a selected state.
- With liquidGlass or crystalGlass the segmented track is glass and a capsule, its selection a raised, nearly opaque pill lighter than the track, and the other labels are 88% of the text color. soft and ghost take a stronger fill. In every filled variant the indicator lifts into a drop of clear glass while it is held, dragged or on its way after a press, and the label under it reads as selected. underline, line and boxed keep their own indicator. Other modes and reduced motion are unchanged.
- With liquidGlass, resting a finger on another tab for a moment draws the lens over to it. In a horizontal list a finger that moves first scrolls the list.
- In pills, bordered, solid and soft a label takes the color made for the fill only while the fill lies under it. On the way, under the lens and during a swipe on the content it has the text color.

## Known limits and mistakes to avoid

- TabsTrigger must be a direct child of TabsList, because the indicator is placed from the measured box of each tab. A fragment is fine, a wrapping View is not.
- A vertical list does not scroll. Keep it short or put it in your own scroll view.
- TabsPanels is as tall as its tallest page, because all pages sit in one row.
- ghost marks the selected tab with a quiet fill, unlike the web package where only the text changes. On touch there is no hover to carry that fill, and the fill is what a finger drags.
- boxed has no inverted corner curves as on the web. The selected tab is a box that opens toward the panel.
- There is no arrow-key movement between tabs. With a keyboard every tab is its own stop and Enter or Space selects it.
- Do not use Tabs to pick a value in a form. Use native-segmented-control, which is a radio group.
- With liquidGlass the horizontal list's scroll view is 8 points wider at each side and up to about 30 points taller than the row, with matching negative margins, so the lifted lens is not cut. It takes no more room in the layout, but on Android a touch in that band above the row goes to the scroll view.

Related package IDs: `native-segmented-control`, `native-bottom-nav`, `native-carousel`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
