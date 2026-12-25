---
name: virtari-native-input
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-input in a React Native or Expo app. Single-line text field with icons, addons, a clear button, password reveal and a password strength meter."
---

# @virtari-packages/native-input

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-input`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-input`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-input`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Input draws its own frame. InputField adds label, description, error, counter (showCounter with maxLength), clearable and leftSection/rightSection, and its ref is the TextInput.
- size is 2xs to 2xl (md default, 44 points on touch). On touch density the text is never under 16 points whatever the size.
- type (text, name, username, email, password, new-password, tel, url, number, decimal, search, one-time-code) sets inputMode, capitalisation, correction, autoComplete and textContentType together. Any TextInput prop given by hand wins, and every TextInput prop passes through.
- Compose icons and affixes as on the web: InputWrapper with InputIcon, InputGroup with InputAddon. They share one frame with the Input, and a press anywhere on the frame focuses it. An InputIcon without side takes the edge it was written on.
- invalid, required, disabled and readOnly come from the surrounding Field unless set on the input. Use value/defaultValue with onChangeText.
- PasswordInput has an eye whose name says what a press will do (showPasswordLabel, hidePasswordLabel) and, by default, a strength meter. showStrengthMeter={false} is for sign-in and switches autofill from new-password to current-password.
- Inside a Form the return key reads next and moves to the following field, and done on the last one, which submits. Your own returnKeyType, enterKeyHint or submitBehavior wins.
- style lays out the frame and inputStyle styles the text. Build another text control from InputShell, TextControl and InputAction.
- Per type, on both platforms: name (words, name autofill), username, email (email keyboard, no capitals or correction), password and new-password (secure, current-password or new-password autofill, which is what lets iOS and Android offer a saved or a strong password), tel (phone pad), url, number (number pad), decimal (pad with a decimal mark), search (search return key), one-time-code (number pad, code from the text message). textContentType is for iOS and autoComplete for both; both are set.
- The eye of PasswordInput keeps the caret and the selection where they were when the field is focused, and while the password is shown Android gets the visible-password keyboard so the keyboard does not learn or suggest it.
- The keyboard follows the theme (keyboardAppearance) on iOS. InputField, PasswordInputField and TextareaField take labelPlacement from Field.
- In liquid glass the frame is clear glass with a full edge, and an invalid field takes an outline as well. A disabled field keeps its opaque fill. A field inside InputGroup, NumberInput or a glass surface is not glass by itself.

## Known limits and mistakes to avoid

- A bare invalid Input is only a red frame. Put it in a Field or use InputField so the error has words and an icon.
- InputField has no revealable or showStrengthMeter. Use PasswordInputField.
- typingPulse and the deprecated inputSize from the web do not exist. editable is not a prop: use disabled or readOnly.
- minLength on PasswordInput only informs the meter. Validate the length yourself.
- InputIcon is decorative and hidden from screen readers. An action inside the frame needs a named button, such as InputAction.
- On the web build the control's hint is sent as aria-description, which not every screen reader speaks.
- iOS clears a secure field when typing starts again after it was hidden. That is the system's behaviour and the reveal button does not change it.
- type number shows a pad without a minus or a decimal mark on iOS. Use decimal, or NumberInput, for those.
- Autofill for sign-in needs both fields on one screen: type username or email, then type password.
- A form on a tablet should not be as wide as the window. Limit the column it sits in; the input fills what it is given.

Related package IDs: `native-fieldset`, `native-textarea`, `native-form`, `native-label`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
