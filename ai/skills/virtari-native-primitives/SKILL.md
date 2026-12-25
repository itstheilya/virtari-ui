---
name: virtari-native-primitives
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-primitives in a React Native or Expo app. Behaviour without a look of its own: Pressable, Overlay, presence, anchoring, Collapse and FieldFrame."
---

# @virtari-packages/native-primitives

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-primitives`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-primitives`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use these to build a component that Virtari does not have. For a screen, use the finished components.
- Pressable brings the press spring and light, the focus ring, the disabled state and a press area of at least 44 points. Pick scale: control, icon, chip, wide, card or none. A Pressable that asks for no scale, light, swell, pull or pulse runs none of the motion: no shared values and no animated style.
- Overlay with usePresence makes anything that opens over the page. Render it while presence.mounted is true. Android back, Escape in a browser and Escape from a hardware keyboard close the topmost layer only, and focus goes back to triggerRef.
- useAnchor places content next to its trigger, flips it when there is no room and keeps it inside the safe area and above a docked keyboard. It measures again when the window turns or is resized. room is the most space there is above or below the trigger.
- FieldFrame draws the fill, the 3:1 edge, the status and the focus ring of an editable control.
- useWindowClass gives the room the window has: size is compact under 600 points, medium under 840 and expanded above, short is true under 480 points of height, and fontScale is the reader's text size. Use it for what belongs to the window, such as sheets, dialogs and navigation. A component inside a page measures its own width with onLayout instead.
- useKeyboard gives where a docked keyboard starts, as soon as it begins to move, and null when there is none. useKeyboardInset gives how many points of the overlay layer it covers. Both take an active flag, so only open layers listen.
- On touch a control that moves shows its press after 40 ms (LIQUID_PRESS.touchDelay, through unstable_pressDelay, which the caller can override), so a touch a scroll view takes at once lights nothing; a shorter tap shows as it ends and stays for 130 ms. onPressIn and the pressed state come that much later too.
- light is one round view with a gradient, mounted by the first press and moved on the UI thread. It blooms where the finger landed, holds, then spreads as it fades, with the web's timing (PRESS_LIGHT).
- pull lets a held finger drag the control a few points through a rubber band; it stretches along the pull and swings back like gel in half a second (LIQUID_PRESS.release, the web's spring). It only listens to moves, so it never takes a scroll or changes when a press is cancelled. swell makes glass grow under a press (1.08, six points a side at most) instead of giving. pulse swells and lights the control once when its value changes. The numbers are LIQUID_PRESS, the web's.
- under takes what is drawn first, beneath the light and the content: pass <ControlGlass /> there, not as a child.
- Wrap a control's content in PressContent so letters keep their shape while the body stretches. Its swap prop fades new content in when the value changes, and hidden keeps its room under a spinner.
- usePressMotion gives the same body to several pressables: put motion.body on the view that moves, call motion.measure when it is laid out, and pass the motion to each Pressable as body. An attached ButtonGroup does this.
- FieldFrame is glass in liquid glass (useFieldGlass): a clear fill, a full 3:1 edge and an outline when invalid. A disabled field and a field that already lies on glass keep their fill. With fieldFrameStyle pass glass yourself and render <ControlGlass /> first.

## Known limits and mistakes to avoid

- Pressable has no role by default. Set accessibilityRole and a name.
- Pressable with an asChild child has no press spring or light. The child draws its own feedback.
- Content placed by useAnchor must be absolutely positioned and is invisible until it is measured.
- On Android a press area cannot reach outside the parent's bounds.
- Never use the height of a keyboard event to move something. An Android window may already have been made smaller, and a floating or split keyboard on an iPad covers no edge. useKeyboardInset measures what is really covered and is 0 in both cases.
- The keyboard hooks compare screen coordinates with the window. In a window that does not start at the top of the screen, such as an iPad Stage Manager window, the inset can be off by that distance.
- Never decide by the kind of device. A tablet in split view is a compact window, and a phone on its side is wide and short.
- Escape from a hardware keyboard reaches an overlay only while something inside it has keyboard focus.
- Reduced motion leaves only color: the light fades without spreading, and nothing gives, swells, stretches or follows.
- The press light is placed with getBoundingClientRect where the host has it, and with the event's locationX otherwise.
- In a browser an absolutely placed glass layer paints over an input that is not positioned. Give a bare TextInput beside ControlGlass position relative on web.

Related package IDs: `native-core`, `native-utils`, `native-travel`, `native-button`, `native-dialog`, `native-popover`, `native-sheet`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
