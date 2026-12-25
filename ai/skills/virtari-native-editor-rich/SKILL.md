---
name: virtari-native-editor-rich
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-editor-rich in a React Native or Expo app. RichEditor and RichText: a rich text editor that is one native text input, built on react-native-enriched-html, with HTML in and out, a themed document, mentions, images, links, colors and a formatting bar. An optional package that needs a development build."
---

# @virtari-packages/native-editor-rich

React Native package of Virtari Native (snapshot 0.1.0). It has no web twin; the native source is the only contract. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-editor-rich`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-editor-rich`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Choose this package when people write long or formatted text and expect a real text field: a selection that runs across paragraphs, autocorrect, dictation, the system's selection menu, underline, six heading levels, alignment, colors, highlight, text size, mentions and hashtags, and HTML as the stored format. Choose native-editor when the app must run in Expo Go or without native code, when the document should be blocks that are dragged to reorder, when Markdown or JSON is the stored format, or when it needs dividers, code blocks with syntax colors or undo and redo buttons.
- Install: add react-native-enriched-html (1.3.x) to the app, then this package and native-editor-toolbar. The engine has native code, needs the New Architecture and React Native 0.82 or later, and is not in Expo Go: run npx expo prebuild and npx expo run:ios or run:android, or build with EAS, then use the development build. Without the native view RichEditor and RichText throw one sentence that says so. No other Virtari package imports the engine, so apps that do not install this one pay nothing.
- RichEditor keeps its own document. Give defaultValue (HTML or plain text) once, and ask for the result with await ref.getHTML() when saving or sending. onChangeText reports plain text on every change. onChangeHtml reports HTML after htmlDelay (400 ms) without a change, because the engine parses the whole document to write it. ref.setValue(html) replaces the document and ref.clear() empties it.
- The ref also has focus, blur, getText, getMetrics (text, characterCount, wordCount, isEmpty), setSelection, toggle(tool), setHeading(level), insertImage, insertLink, insertMention and startMention.
- Every part of the document is drawn from the theme: body text, h1 to h6, quote, inline code, code block, links, mentions, list markers, checkboxes, caret, selection and placeholder. They follow light and dark, brand colors, surface style and density as they change, and the system text size.
- variant="field" (default) draws the frame of an input and reads the surrounding Field: label, hint, error, required, disabled and read-only. variant="plain" has no frame. minRows (3) and maxRows (Infinity) bound the height in lines of body text; with a finite maxRows the text scrolls inside, otherwise the editor grows and the page scrolls.
- tools names what the bar offers: bold, italic, underline, strike, code, heading, quote, codeBlock, bulletList, orderedList, checkList, align, textColor, highlight, fontSize, link, image, mention, clear. The order and grouping are fixed. A chat box passes a few names. image appears only with onRequestImage and mention only with mentions. headingLevels limits the text style panel.
- toolbarPlacement is auto by default: the bar floats on the keyboard, and sits above the text when the editor itself is at least 600 points wide, measured with onLayout, not by device. keyboard and top force one. onToolbarInsetChange, or useToolbarInset from native-editor-toolbar, tells how much of the bottom is covered, to pad a scroll view.
- A tool the engine reports as blocked at the caret (isBlocking) is disabled, for example bold inside a code block or a heading, and link inside inline code. A tool it reports as conflicting stays enabled: the engine then replaces the other format, which is how a heading becomes a list.
- Links: the link tool opens an address and text entry in the bar, edits the link under the caret and can remove it. Only web, mail, phone and message addresses are accepted. Typed addresses become links by themselves; autoLink={false} turns that off.
- Images: onRequestImage has the same shape as in native-editor, () => Promise<{ src, alt?, aspectRatio? } | null | undefined>. Open your picker and upload there. onPasteImages receives images pasted from the clipboard as local addresses; upload them and resolve with what to insert. An image is drawn at most 480 points wide and never wider than the editor or than the picture itself.
- Mentions and hashtags: mentions={[{ indicator: "@", search }, { indicator: "#", search }]}. search(query) may be async and returns rows with key, label, description, icon or leading, text and attributes. The list is drawn by the bar while typing, a slower earlier answer is dropped, and typing fast asks once. Start attribute names with data-.
- markdownShortcuts (default on): # to ###### and a space, - , 1. , [] , > and three backticks with a space at the start of a line, and **bold**, *italic*, ~~strike~~ and `code` inside a line.
- Chat composer: minRows={1}, a small maxRows, a few tools, submitBehavior="submit" with onSubmit and returnKeyType="send", then getHTML() and clear() when sending. clear() also turns off the character formats that were on.
- showCount shows the word count under the text. maxLength shows characters used of the limit, turns the frame and the counter to the error state past it, and announces it once.
- Text and highlight colors are theme roles (primary, success, warning, danger, info, accent, and muted for text). The document stores each as the value of the standard light theme, and RichEditor and RichText swap it for the current theme's value when they show a document, so a text colored in light mode stays readable in dark and follows a brand. colorsForTheme and colorsForStorage do the same for HTML you handle yourself.
- HTML from outside is sanitized before the engine reads it, on every platform, in defaultValue, setValue and RichText: scripts and other active elements go with their content, as do comments, event attributes, addresses that are not web, mail, phone or message links, and style declarations that load a resource. sanitizeHtml, isSafeHref and htmlToText are exported.
- RichText shows a document with the same look and no input. onLinkPress (default opens it with Linking), onMentionPress and onImagePress report presses; an unsafe address is never opened or reported. selectable and numberOfLines are passed on.
- contextMenuItems adds entries to the system's selection menu on iOS and Android.
- In Jest, mock the engine: jest.mock("react-native-enriched-html", () => require("<path>/engineMock")), with the mock from this package's test folder. It records the props and commands and reports the native view as present.
- labels, toolbarLabels and linkLabels translate every built-in word, color names included.
- Documents from other editors: richSupport(html) returns { supported, lost } and names what the engine would drop: table, nestedList, divider, media, callout, toggle, caption, block, comment, mention (written as a span), indent, script (sub and sup), case, highlight (a mark element), codeLanguage and math. RichEditor calls onUnsupportedContent with it for defaultValue and every setValue, before anything can be edited, and shows such a document read-only; getHTML then returns the document exactly as it was given. allowLossyEditing lets people edit it anyway.
- RichText shows such a document through readableHtml: a table row becomes a line with its cells side by side, a divider a line of dashes, a callout a quote, a toggle its title in bold above its content, a caption an italic line, a video or frame a link to its web address, and raised and lowered digits their Unicode characters. A checklist written as data-type="checklist" is read as the engine's own checkbox list.
- The look follows docs/editor-content.md as far as the engine takes values: sizes and weights of headings, the quote bar, code fills, link, mention, and list markers set so that the text of a list starts one marker column (24) in. The engine sets the distance between blocks and the line height of headings itself and has no indent, table, callout or toggle; scripts/editor-look/known.json lists these. Use native-editor where a document must look the same as on the web.

## Known limits and mistakes to avoid

- The engine has no undo or redo command, so there are no such buttons and no ref methods. On a hardware keyboard the web build undoes with the usual keys; on iOS and Android this was not checked.
- There are no tables, nested or indented lists, dividers, embeds, font family tool, image captions, resizing or alt text (alt from onRequestImage is not kept), and no syntax colors in code blocks. There is no insert-text command: text is typed, pasted or set as a whole.
- It is uncontrolled. A new defaultValue after mount is ignored, and there is no value prop.
- maxLength does not stop typing or paste, because the engine has no such limit. Check ref.getMetrics() before saving.
- onChangeHtml follows changes of text and of the formats at the caret. Ticking a checkbox changes neither, so it may not fire; getHTML() is always exact.
- Only the role colors follow the theme. A color that came from elsewhere, such as pasted or server HTML with its own colors, is drawn as written and can be hard to read in the other scheme. Colored text on a highlight is not contrast-checked; each is checked against the canvas and body text.
- When the theme changes while an editor is open and its document holds role colors, the document is written again with the new values, which moves the caret to where the engine puts it after setValue.
- Clear formatting removes the character formats the engine reports at the selection, plus color, highlight and size. In a selection with mixed formats, a format that is not reported as on stays. Paragraph kinds are kept.
- The engine places list markers, checkboxes and the quote bar from the left and has no right-to-left layout of its own. The web build is therefore kept left-to-right inside a right-to-left page. How Persian or Arabic paragraphs and lists look on iOS and Android was not seen.
- Mention lists are drawn by the bar, so toolbar={false} also means no list. Tools appear in the fixed order, not the order of the tools array.
- contextMenuItems, autoCorrect and the system text size have no effect in the web build, and the web build needs a browser: it cannot render on a server.
- The editor fills its container like any field. On a wide screen put a document in a Container so lines stay readable.
- The bar floats over the page. The editor does not scroll itself into view: put it in a keyboard-aware scroll view and pad it with the reported inset.
- The package was run in a browser through the engine's web build: typing, Markdown shortcuts, mentions, links, colors, headings, sending, sanitizing and RichText presses. On iOS and Android it is covered by unit tests against a mock of the engine only: the system keyboard, selection menu, dictation, paste of images, text size scaling, growth between minRows and maxRows and VoiceOver or TalkBack have not been seen on a device.
- What RichText shows of a document the engine cannot hold is a reading version, not the document: merged cells, column widths, cell colors, nesting depth of lists, blocks of an app, comments and the kind of a callout are not drawn. Use native-editor to show or edit such a document whole.
- With allowLossyEditing, saving writes the engine's version of the document and what richSupport listed is gone. A highlight written as a mark element counts as a loss even though the engine has highlights, because it is not read as one.

Related package IDs: `native-editor-toolbar`, `native-editor`, `native-fieldset`, `native-textarea`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
