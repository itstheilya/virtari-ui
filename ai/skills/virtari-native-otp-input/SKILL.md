---
name: virtari-native-otp-input
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-otp-input in a React Native or Expo app. One-time code entry: one real text field under a row of cells, with SMS autofill, paste, and refused and accepted states."
---

# @virtari-packages/native-otp-input

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-otp-input`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-otp-input`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-otp-input`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Use value or defaultValue with onChange, and check the code in onComplete, which runs each time the last cell is filled. length defaults to 6, type to numeric.
- Set invalid when the code was refused: the cells turn red and shake once. Set valid when it was accepted: a hop runs through the cells, a check mark lands on the last one and validLabel is announced. Clear invalid as soon as the code is edited.
- Say in words what went wrong, with the error of the surrounding Field. The cells alone show color and movement.
- Screen readers meet one text field, not six. Its name is label, else the label of the field around it, else One-time password. Translate it.
- Pasted text is cleaned, so "Your code is 123-456" fills 123456. Persian and Arabic digits become 0 to 9 unless normalizeDigits is off.
- mask shows dots and makes the field secure, so a screen reader does not read the characters.
- size sm, md and lg are the control heights of the same names. The cells shrink together when the row is too narrow.
- The row never stretches: it hugs its cells on a tablet, and on a 320 point screen six cells of any size shrink together to fit. The cells grow in height with the reader's text size.
- SMS autofill is asked for on both platforms (autoComplete sms-otp on Android, one-time-code with textContentType oneTimeCode on iOS). On Android the code is offered by the keyboard or the system's autofill, which needs the SMS in the format your SMS provider documents for it.

## Known limits and mistakes to avoid

- Do not build a code field from several inputs. Autofill fills only one of them.
- Do not pass maxLength. It would cut a pasted message before the code in it is found, so the prop does not exist.
- The caret stays after the last digit. Tapping a filled cell does not select that cell; people delete back to it.
- selectOnFocus, name, form and dir from the web do not exist. The cells always run left to right.
- With mask, iOS clears a secure field when editing starts again.
- Autofill from a text message and the paste menu cannot be seen in the web preview. They were reasoned from the props of the one real text field.

Related package IDs: `native-fieldset`, `native-input`, `native-phone-input`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
