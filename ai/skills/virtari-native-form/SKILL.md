---
name: virtari-native-form
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-form in a React Native or Expo app. Form scope with next-field and submit behaviour, a keyboard-safe scroller, plus FormField, FormItem, FormLabel, FormControl, FormDescription and FormMessage."
---

# @virtari-packages/native-form

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-form`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-form`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-form`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Spread a form library's methods on Form as on the web and give it onSubmit: <Form {...methods} onSubmit={methods.handleSubmit(save)}>. react-hook-form is not imported or required: FormMethods describes the shape used (register, watch or getValues, getFieldState, formState, optional subscribe).
- useLocalForm({ defaultValues, validate }) returns the same shape for a form that needs no library. It validates on submit and then on every change.
- FormField name and render({ field, fieldState, formState }). Wire a text control with value={field.value}, onChangeText={field.onChange}, onBlur={field.onBlur}, ref={field.ref}; field.onChange takes the value itself.
- Inside render use FormItem > FormLabel, FormControl, FormDescription, FormMessage. FormControl gives the control its label, hint (error, description, required) and invalid state through FieldContext, so any Virtari control works inside it.
- Form works with no methods at all: the return key still walks through the Inputs inside and calls onSubmit from the last one.
- Submit from a button with useFormSubmit() so it takes the same path as the return key: the fields that are still invalid shake, and the first one is brought into view.
- FormItem takes required, disabled and orientation. horizontal is a row for a label and one compact control.
- FormScrollView is the scroller for a screen with a form, with no outside dependency. It lets a press on a button land while the keyboard is up (keyboardShouldPersistTaps handled), keeps the focused field above the keyboard on both platforms (the system inset on iOS, the measured covered part as bottom padding on Android and the web, then scrolls the focused field into the room), and scrolls to a field the Form asks for. It works around the Form or inside it and takes every ScrollView prop.
- After a failed submit the first invalid field in reading order is scrolled into view with its label and error. A text field also takes focus. A field with any other control is found through its Field or FormItem. focusFirstInvalid={false} turns both off.
- A new error is spoken by its own live region on Android and by an announcement on iOS. When a second submit fails on the same first error, the Form says its label and error again on both platforms.
- FormItem labelPlacement is top (default), side or auto, as on Field: auto puts the label beside the control while the item itself is at least 480 points wide. Use FieldGrid from native-fieldset for two columns.
- The return key moving to the next field also scrolls that field into view.

## Known limits and mistakes to avoid

- FormField has no control prop. It reads the methods from the surrounding Form.
- The wiring to react-hook-form goes through its public register, watch and getFieldState and was tested against an object of that shape, not against the library itself. Re-rendering relies on the form's owner re-rendering, or on subscribe where it exists.
- Field order for the return key is reading order on the web and on platforms whose nodes can compare positions, and mount order elsewhere. A field mounted later than the ones after it may be visited last there.
- Only text fields take part in next-field order and take focus. After a failed submit another control is scrolled into view and spoken, not focused.
- useFormField throws outside FormField and FormItem, as on the web. formItemId, formDescriptionId and formMessageId are gone; formLabelId is the label's nativeID.
- FormMessage draws nothing without an error or children; it stays mounted so the announcement works.
- Scrolling to a field needs FormScrollView. With a plain ScrollView the field is still focused, which scrolls only as far as the platform does by itself; wrap that one in KeyboardAvoidingView or set automaticallyAdjustKeyboardInsets yourself.
- On Android the keyboard room is measured from the scroller's place in the window. A scroller that does not reach the bottom of the window, such as one above a tab bar, gets only the part the keyboard really covers.
- FormScrollView cannot be seen working in the web preview: there is no system keyboard there. It was checked there only for scrolling to the first invalid field.
- A vertical FormItem draws its FormLabel children first and the rest after them, whatever order they were written in.
- With a hardware keyboard on a tablet there is no on-screen keyboard and nothing moves; the return key still walks the fields.

Related package IDs: `native-fieldset`, `native-input`, `native-textarea`, `native-label`, `native-button`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
