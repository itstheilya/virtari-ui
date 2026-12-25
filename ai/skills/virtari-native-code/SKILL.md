---
name: virtari-native-code
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-code in a React Native or Expo app. Inline code, read-only code blocks and a code editor built on a text input, highlighted by a small built-in tokenizer."
---

# @virtari-packages/native-code

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-code`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-code`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-code`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use InlineCode inside Text for a word or two, CodeBlock code=string for read-only source and CodeEditor value/onValueChange for editable source. CodeEditor is controlled and its ref is the text input.
- CodeBlock and CodeEditor share variant card, minimal and embedded, size sm, md and lg, filename, filenameIcon, caption and the copy props. Without a filename the header shows the language name.
- The copy button appears only when onCopy is given; the package has no clipboard dependency. Call your clipboard inside onCopy, for example expo-clipboard's setStringAsync, and return its promise: a rejected promise shows the error state. copyLabel, copiedLabel and copyErrorLabel are the spoken names. copyable={false} hides the button.
- CodeBlock: showLineNumbers, highlightLines (counted from 1), diff="unified" colors lines that start with plus or minus and does not compute a diff, wrap turns sideways scrolling into wrapping, maxHeight is a number of points.
- CodeEditor: showLineNumbers defaults to true, minLines and maxLines bound its height, and accessoryKeys is a row of keys shown under the editor while it has focus, for brackets and other characters that are deep in a phone keyboard. "\t" in that list is the indent key and inserts tabSize spaces, or a tab with insertSpaces={false}. Pass accessoryKeys={false} to hide the row.
- CodeEditor reads its Field: label, hint, disabled, read-only and invalid come from the surrounding field when the props are not set.
- tokenize(code, language) returns lines of { text, role } and CodeSpans renders one line, for highlighting elsewhere. KNOWN_LANGUAGES lists what is highlighted: javascript, typescript, jsx, tsx, json, css, html, xml, markdown, python, go, rust, sql, yaml and bash, with their short names. Any other language is shown as plain text.
- Code is always laid out left to right, also in a right-to-left app. The header and caption follow the app's direction.
- Long lines scroll sideways inside the block while the page scrolls up and down, on Android too: the sideways scrollers are marked nestedScrollEnabled. On a wide screen the block takes the width it is given; put it in a Container or a Col to keep it beside its text.

## Known limits and mistakes to avoid

- The highlighter is a lexer, not CodeMirror: it colors comments, strings, numbers, keywords, tags and properties and knows nothing about structure. JSX, template literal interpolation and embedded languages get approximate colors. There is no extensions prop, bracket matching, folding, search, autocomplete or multiple cursors.
- CodeBlock has no renderer prop and does not virtualize: every line is a view, so a file of thousands of lines is slow. Show an excerpt.
- On iOS and Android the editor passes colored text as children of the native text input. On web the input is a transparent textarea over the colored text. Only the web path was run in a browser; the native path is covered by unit tests, not by a device.
- CodeEditor hides line numbers when wrap is on, because a wrapped line has no single number row to sit beside.
- Unwrapped editor width is estimated from the longest line at 0.62 of the font size per character. A custom monospace font with wider characters will wrap its longest line; set wrap, or choose a font with a 0.6 advance.
- The Tab key of a hardware keyboard moves focus as usual. Indent comes from the accessory key. There is no automatic indentation after Enter.
- InlineCode nested in native Text draws only its background and color: React Native ignores padding, border and radius on nested text. It takes the size of the text around it and has no size of its own.

Related package IDs: `native-text`, `native-copy-button`, `native-editor`, `native-kbd`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
