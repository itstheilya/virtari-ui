---
name: virtari-native-primitives
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-primitives in a React Native or Expo app. Behaviour without a look of its own: Pressable, Overlay, presence, anchoring, Collapse, FieldFrame and the draggable selection."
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
- Pressable brings the press spring and light, the focus ring, the disabled state and a press area of at least 44 points. Pick scale: control, icon, chip, wide, card or none.
- Overlay with usePresence makes anything that opens over the page. Render it while presence.mounted is true. Android back, Escape in a browser and Escape from a hardware keyboard close the topmost layer only, and focus goes back to triggerRef.
- useAnchor places content next to its trigger, flips it when there is no room and keeps it inside the safe area and above a docked keyboard. It measures again when the window turns or is resized. room is the most space there is above or below the trigger.
- FieldFrame draws the fill, the 3:1 edge, the status and the focus ring of an editable control.
- useTravel moves a selection indicator on a spring and lets a finger drag it between items.
- useWindowClass gives the room the window has: size is compact under 600 points, medium under 840 and expanded above, short is true under 480 points of height, and fontScale is the reader's text size. Use it for what belongs to the window, such as sheets, dialogs and navigation. A component inside a page measures its own width with onLayout instead.
- useKeyboard gives where a docked keyboard starts, as soon as it begins to move, and null when there is none. useKeyboardInset gives how many points of the overlay layer it covers. Both take an active flag, so only open layers listen.
- Sheet is the panel for a choice. In a compact window it is a bottom sheet that can be pulled down by its top, or by its list once that is at its start. In a medium or expanded window it opens as a popover at triggerRef, and as a centred panel when there is no trigger, when the window is short, or when there is too little room beside the trigger. Its content stays mounted through those changes, so typed text, scroll and selection survive a turn of the device.
- In a Sheet, give a list the props of useSheetScroll so a pull at its start moves the sheet. scroll wraps plain content in a scroll area, footer keeps actions in reach above the keyboard and replaces the close button, doneLabel turns the cross into a Done button, tall keeps one height while results change, width sets the popover and panel width, and presentation="sheet" keeps the bottom sheet in a wide window. useSheetMode tells content which of the three it is in.

## Known limits and mistakes to avoid

- Pressable has no role by default. Set accessibilityRole and a name.
- Pressable with an asChild child has no press spring or light. The child draws its own feedback.
- Content placed by useAnchor must be absolutely positioned and is invisible until it is measured.
- On Android a press area cannot reach outside the parent's bounds.
- Never use the height of a keyboard event to move something. An Android window may already have been made smaller, and a floating or split keyboard on an iPad covers no edge. useKeyboardInset measures what is really covered and is 0 in both cases.
- The keyboard hooks compare screen coordinates with the window. In a window that does not start at the top of the screen, such as an iPad Stage Manager window, the inset can be off by that distance.
- Never decide by the kind of device. A tablet in split view is a compact window, and a phone on its side is wide and short.
- Escape from a hardware keyboard reaches an overlay only while something inside it has keyboard focus.

Related package IDs: `native-core`, `native-utils`, `native-button`, `native-dialog`, `native-popover`. Discover their focused skills from the catalog; do not load all packages at once.
