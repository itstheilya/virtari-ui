---
name: virtari-native-editor-toolbar
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-editor-toolbar in a React Native or Expo app. The formatting bar that editors share: groups of tools above the keyboard or above the document, panels for blocks, colors and choices, a list of suggestions, and a link row."
---

# @virtari-packages/native-editor-toolbar

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-editor-toolbar`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-editor-toolbar`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- EditorToolbar takes open and groups: ToolbarGroup[] of { key, label?, items }. An item is { type: "action", key, label, icon, selected?, disabled?, onPress } or { type: "menu", key, label, icon, selected?, swatch?, disabled?, panel: (close) => node }. It holds no editor state: build the groups from the editor's selection on every render.
- placement="keyboard" (the default) draws the bar in the overlay layer on top of the docked keyboard, measured with useKeyboardInset, or on the bottom safe area when there is no keyboard. placement="top" draws it in place, for a tablet or a full-screen editor with the bar above the document.
- The bar decides by its own measured width. Under 600 points it is one row that scrolls sideways, edge to edge above the keyboard. From 600 points the keyboard bar floats, centred, at most 768 wide with its tools centred, and the top bar wraps its groups so nothing scrolls.
- When a row holds more tools than fit, a small round button at the end scrolls on (labels.more) and one at the start scrolls back (labels.back). They cover part of the last tool in view, so the row visibly continues.
- A menu opens its panel next to the tools: above them over the keyboard, below them in the top placement. The tools stay mounted, the menu reports expanded, and the last button of the row becomes Close. Android back and Escape close the panel before anything else. A press on the open menu closes it too. The panel's height follows its content on the slide spring and is at once there with reduced motion.
- The panel is limited to 288 points and to the room between the top safe area and the bar, never under 96, and scrolls inside. In a window lower than 480 points, such as a phone on its side, the tools are 36 points instead of 40.
- ToolbarChoicePanel has layout grid (tiles with the icon above the name, three across a 320 point bar), list (rows with a description and a check) and row (icon buttons, for alignment). ToolbarColorPanel leads with the choice that removes the color and gives onSelect(null) for it; the chosen swatch has a ring and a black or white check, whichever reads on that color. Call close() from onSelect when the panel should close after a choice.
- suggestions is the list for / and @. null hides it, an array shows rows with icon or leading, label and description, and an empty array shows suggestionsEmpty. It is a list of up to three and a half rows above the tools, and one sideways row of chips in a window lower than 480 points. The count is announced to screen readers on every change. Filtering and keyboard selection belong to the editor.
- entry replaces the tools with one row. ToolbarLinkEntry is that row for links: an address field with the URL keyboard and autofill, a second field for the words when text is given, Apply, Remove when existing, and Cancel. Apply gives the address through normalizeHref, which adds https://, turns a bare mail address into mailto:, keeps tel:, sms:, relative paths and app schemes with //, and returns null for javascript:, data:, vbscript:, file: and anything that is not an address. A refused address is named under the field and announced.
- onInsetChange(points) and useToolbarInset() give the points of the bottom that the keyboard, the bar and an open panel or list cover. Pad or scroll the document by it so the caret stays in view. It is 0 for the top placement and when closed.
- A press on the bar does not take focus from the text. In a browser the bar cancels the mouse-down; on iOS and Android its own scrollers use keyboardShouldPersistTaps="always". onHide adds the hide-keyboard button at the end of the keyboard bar; the editor blurs its input there.
- On web the bar is one Tab stop: arrow keys, Home and End move between tools, Tab goes on into an open panel, and Escape closes the panel and returns focus to its tool. Tools show their label as a tooltip on hover and keyboard focus, and on a long press on iOS and Android.
- labels translates toolbar, hideKeyboard, close, more, back, suggestions and suggestionsCount (with {count}). ToolbarLinkEntry has its own labels: address, text, apply, remove, cancel, invalid.

## Known limits and mistakes to avoid

- The top placement lives in your layout. If it sits inside a ScrollView, that ScrollView needs keyboardShouldPersistTaps="handled" or "always", or the first tap on a tool only closes the keyboard.
- The keyboard bar floats over the page and does not move it. Use onInsetChange or useToolbarInset to make room, or the last lines of the document stay under the bar.
- Group labels and the toolbar role reach screen readers on web. VoiceOver and TalkBack do not announce a container that is not itself a control, so there each tool is read by its own name and state only.
- Screen reader focus stays on the menu when its panel opens, and the panel follows the tools in reading order. Focus is not moved into the panel.
- A long press on a tool shows its name and does not run it. In a browser the long-press tooltip is off, because its layer would take the next tap and close the keyboard.
- On iOS and Android a hardware keyboard reaches the tools through the system's own focus order; the arrow-key movement is web only.
- The start and end scroll buttons rely on the scroll offset counting from the start edge. That was seen in a browser in both directions; right-to-left on iOS and Android has not been seen on a device.
- Everything was photographed and driven in a browser at 320 to 1366 points wide, light, dark, glass, liquid-glass and right-to-left: wrapping, scrolling, panels, suggestions, the link row, focus staying in the text, arrow keys and Escape. A browser has no system keyboard, safe areas, system glass, VoiceOver or TalkBack: the position on a real keyboard, the panel height above it, an iPad's floating keyboard and Android back were covered by unit tests or by reading the code only.
- ToolbarColorPanel checks contrast for hex and rgb() values. Any other color format gets a white check on a dark disc.
- The bar has no picker for images, files or dates. A menu's panel is any node, but it stays inside the bar: for something larger open a Drawer or Dialog from an action.

Related package IDs: `native-editor`, `native-tooltip`, `native-primitives`, `native-color-picker`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
