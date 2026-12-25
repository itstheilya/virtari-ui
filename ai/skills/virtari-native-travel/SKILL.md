---
name: virtari-native-travel
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-travel in a React Native or Expo app. The selection that travels: a spring-driven indicator a finger can drag between items, and the drop of clear glass it becomes."
---

# @virtari-packages/native-travel

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-travel`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-travel`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use it for a component with a selection that moves between items. Tabs, SegmentedRadio, BottomNav, Pagination, Switch and Slider already stand on it.
- useTravel moves a selection indicator on a spring and lets a finger drag it between items. It returns lift (a shared value: 0 at rest, toward 1 while the selection is held, dragged or on its way after a press, 0 again when it lands, always 0 with reduced motion and where the selection takes no lens, so no spring runs for it in other modes), hot (the item whose label reads as selected while the selection is over it, as React state) and raised.
- In a mode with a lens (liquidGlass), put <TravelDrop travel={travel} radius={restingRadius} /> as the last child of the track: the selection lifts into a drop of clear glass above the labels, 12 % wider and 35 % taller (DROP_BAR: 16 points), while indicatorStyle fades the flat shape out. It renders nothing in other modes and with reduced motion. Pass lens: false to useTravel for a line.
- With a lens, a finger that rests 100 ms on another item draws the selection over to it, and can drag on from there. In a row that scrolls (scrolls: true) a finger that moves first is left to the scroll view.
- GlassDrop is the same drop for a knob of fixed size, driven by the control's own 0 to 1 value. Ask useGlassLens() first, and fade the knob out as the value rises.
- On a track drawn with ControlGlass the resting selection takes glassSelection(theme) of native-core: fill and shadow for the shape, ink for its label, quietInk for the others, and track as the dye of the ControlGlass.
- A drag is measured from where the finger landed, so a part taken by its edge stays under the finger there, and the item under the middle of the selection counts, not the one under the finger.
- useAxisGate({ vertical, slop }) decides whether a finger drags a part or scrolls the page, by the direction it went first. Give its onTouchesDown and onTouchesMove to usePanGesture by name, with manualActivation: true. Slider, Switch, the color sliders and the swipe between tabs use it. Do not use activeOffset with a longer failOffset for a control inside a scrolling page: a slanted scroll then drags the control.
- When the resting fill needs a label color of its own, such as white on the primary color, pass solid and color each label by travel.ground(value): fill takes that color, between (the fill is partly under it, or fading into the lens) takes the text color, and page the color of the item. Never color a label from the selected value alone: the fill is still on its way, and white would be lost on a light page.

## Known limits and mistakes to avoid

- Never put an opacity on a lens or on a view around it: the system glass of iOS 26 is not drawn under an opacity below 1. The lens shows nothing at rest by itself.
- A lifted drop reaches past its track. A parent that clips, such as a ScrollView, must be made larger by dropRoom(height) and pulled back by the same margins, as TabsList does.
- A selection chosen by a key or from outside slides flat. Only a press or a drag lifts it.

Related package IDs: `native-primitives`, `native-core`, `native-tabs`, `native-surface-liquid-glass`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
