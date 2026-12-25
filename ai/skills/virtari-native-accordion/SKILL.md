---
name: virtari-native-accordion
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-accordion in a React Native or Expo app. A group of rows that open in place, one at a time or several, and FAQAccordion for a list of questions."
---

# @virtari-packages/native-accordion

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-accordion`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-accordion`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-accordion`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Compose Accordion with AccordionItem (value), AccordionTrigger and AccordionContent. type is required: single works with a string, multiple with a list of strings. In single mode pass collapsible to let the open item close.
- Set variant, size, color, iconType and iconPosition on the group. A trigger can override the icon, an item can override the color.
- Variants: plain and ghost for settings inside a panel, contained or bordered for one framed group, separated or filled for cards of their own. contained and separated follow the surface style, so they turn to glass where panels do.
- Plain words in a trigger or content are styled for you. Pass elements for anything richer.
- Closed content is unmounted. Pass forceMount to AccordionContent to keep the state of a form inside.
- FAQAccordion takes items with id, question and answer. It keeps its own state.
- In liquid glass bordered and contained are one sheet of glass, and each item of separated and filled is its own. Plain and ghost have none.

## Known limits and mistakes to avoid

- Do not put a button inside AccordionTrigger. The whole row is one button and a screen reader would not reach the second one.
- Items must be direct children of Accordion. In a fragment the dividers between them are lost.
- There is no headingLevel and no structured data: a phone reader announces one role per element, and here it is the button.

Related package IDs: `native-collapsible`, `native-text`, `native-icons`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
