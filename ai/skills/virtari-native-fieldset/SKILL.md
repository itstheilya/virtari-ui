---
name: virtari-native-fieldset
description: "Use when building, reviewing, or troubleshooting @virtari-packages/native-fieldset in a React Native or Expo app. Field wires a label, helper text, error and counter to the control inside it; Fieldset groups fields under a legend."
---

# @virtari-packages/native-fieldset

React Native package of Virtari Native (snapshot 0.1.0). It mirrors the web package `@virtari-packages/react-fieldset`: the same exports, part names, prop names, values and defaults wherever they make sense on a phone. Where the two differ, this skill and the native source win. Do not invent exports, props or theme keys.

## Workflow

1. Read [API and entry points](references/api.md) for the exact exported names and prop types. Import from `@virtari-packages/native-fieldset`.
2. Apply the package guidance below. [Examples](references/examples.md) are pages of the Virtari Native example app, so they need `VirtariProvider` above them.
3. Read [the native conventions](references/design.md) before writing styles, motion, gestures or an overlay. Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`), never from a literal.
4. With MCP, call `get_record` with collection `packages`, id `native-fieldset`, then `read_source` for the returned source IDs. `list_records` with `platform: "react-native"` lists every native package.
5. Check the result in light and dark, right-to-left, with large text, with reduced motion, and in the glass surface modes. Give every pressable a role, a name and a state.

## Integration rules

- Wrap any control in Field. It provides FieldContext (labelId, label, description, invalid, required, disabled, readOnly) and the control reads it with useFieldControl, so the control needs no ids or accessibility props of its own.
- The spoken hint is the error, then the description, then requiredLabel (default "required") for a required field. Pass requiredLabel in the app's language.
- error makes the field invalid; invalid={false} overrides that. The error row opens on a spring with an icon, stays mounted as a polite live region, and on iOS a new error is announced with a queued announcement. An error present at mount is not announced.
- metaLayout stacked (default) puts description and counter in one row and the error under it; inline puts all three in one row. descriptionAlign, errorAlign and counterAlign take start or end.
- Fieldset disabled or invalid applies to every Field and control inside. FieldsetLegend names the group and FieldsetDescription, placed right after the legend, is its hint.
- FieldMessage is the error row alone, for a custom field. useFailedCheckShake(invalid) returns the animated style for a control that should shake when it becomes invalid, and again when its Form is submitted while still invalid.
- FormScopeContext and useFormScopeField are how a text control joins next-field and submit behaviour of native-form's Form.
- labelPlacement on Field is top (default), side or auto. auto puts the label beside the control while the field itself is at least 480 points wide, measured by the field, so it is right in split view and in a narrow column of a tablet. The tree is the same in both shapes, so typed text and focus survive a rotation.
- FieldGrid lays fields out side by side: columns (default 2) is the most, and it uses fewer while a column would be narrower than minColumnWidth (default 240). It goes by its own width. Wrap a child in FieldSpan to give it the whole row. Use it for first and last name, or city and postcode.
- Inside a Form every Field registers itself, so after a failed submit the first invalid field is scrolled into view whatever its control is. useFormScopePlace and FormScopePlaceProvider do the same for a custom field.

## Known limits and mistakes to avoid

- The legend sits inside the border at the top, not on the border line as on the web: a line cut needs to know the color behind it, which a native view does not.
- controlId, descriptionId, errorId, counterId and composeFieldDescribedBy from the web do not exist. Native has no id relations besides the label's nativeID, which Field generates.
- The counter is visual only; it is not part of the spoken hint.
- The group name and hint of a Fieldset reach Android and the web. iOS has no group semantics for a non-accessible container, so there the legend is read as ordinary text.
- Label press-to-focus reaches only controls that call useLabelTarget from native-label. Input and Textarea do.
- A label beside its control is centred on a control of the default height. Beside a taller control it sits at the top.
- FieldGrid draws one column until it has been measured once, and its cells are whole points wide. Do not give its children a width or flex of their own.
- On a tablet a form that fills the window is too wide to read. Put it in a Container or a column of limited width; fields fill what they are given.

Related package IDs: `native-label`, `native-input`, `native-textarea`, `native-form`. Discover their focused skills from the catalog; do not load all packages at once.

## Always

- Every color, space, size, radius, type size, shadow and spring comes from the theme (`useTheme()`). Never write a literal value.
- Every pressable is the Virtari `Pressable`, with a role, a name and a state.
- Never give an icon beside text a `size`: the component that holds the text sets it. Beside a heading or a line of text, use `leftSection` of `Heading` or `Text`.
- Lay out with `start` and `end`, never `left` and `right`. Nothing may overlap or clip in right-to-left, with large text, or in a glass surface mode.
- Search the installed source before building: a component that exists is installed with `virtari add <item>`, not rebuilt.
- Done means typecheck, tests and the native rule check pass. The full rules and conventions are kept once, in the `virtari-react-native` skill, which is installed next to this one; [design contracts](references/design.md) links to them.
