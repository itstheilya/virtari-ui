# @virtari-packages/native-textarea API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Textarea` (export) from `@virtari-packages/native-textarea`; source: `native/packages/native-textarea/src/index.ts`.
- `TextareaProps` (type) from `@virtari-packages/native-textarea`; source: `native/packages/native-textarea/src/index.ts`.
- `TextareaField` (export) from `@virtari-packages/native-textarea`; source: `native/packages/native-textarea/src/index.ts`.
- `TextareaFieldProps` (type) from `@virtari-packages/native-textarea`; source: `native/packages/native-textarea/src/index.ts`.
- `TextareaSize` (type) from `@virtari-packages/native-textarea`; source: `native/packages/native-textarea/src/index.ts`.

## Source type declarations

Source: `native/packages/native-textarea/src/Textarea.tokens.ts`

```tsx
export type TextareaSize = InputSize;
```

Source: `native/packages/native-textarea/src/Textarea.tokens.ts`

```tsx
export function textareaMetrics(theme: Theme, size: TextareaSize, fontScale = 1);
```

Source: `native/packages/native-textarea/src/Textarea.tsx`

```tsx
export interface TextareaProps extends Omit<TextInputProps, "style" | "ref" | "editable" | "multiline" | "numberOfLines" | "readOnly">, Pick<FieldControlProps, "invalid" | "required" | "disabled" | "readOnly"> {
  size?: TextareaSize;
  /** Rows shown when empty. */
  minRows?: number;
  /** Rows it grows to before it scrolls inside. `Infinity` never scrolls. */
  maxRows?: number;
  /** Grows with what is typed. Off, it stays at `minRows` and scrolls. */
  autoGrow?: boolean;
  /** Lays out the frame. */
  style?: StyleProp<ViewStyle>;
  /** Styles the text. */
  inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-textarea/src/Textarea.tsx`

```tsx
export function Textarea({ size = "md", minRows = 3, maxRows = 8, autoGrow = true, style, inputStyle, onChangeText, onLayout, ref, ...props }: TextareaProps);
```

Source: `native/packages/native-textarea/src/TextareaField.tsx`

```tsx
export interface TextareaFieldProps extends FieldPart, Omit<TextareaProps, "style" | "ref"> {
  counter?: ReactNode;
  /** Counts the characters, against `maxLength` when there is one. */
  showCounter?: boolean;
  counterFormatter?: (current: number, maxLength?: number) => ReactNode;
  /** Lays out the whole field. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-textarea/src/TextareaField.tsx`

```tsx
export function TextareaField({
  label, description, error, afterControl, requiredLabel, metaLayout, descriptionAlign, errorAlign, counterAlign, labelProps, labelPlacement,
  counter, showCounter = false, counterFormatter = defaultCounterFormatter, invalid, required, disabled, readOnly, style,
  value, defaultValue, onChangeText, maxLength, ref, ...props
}: TextareaFieldProps);
```

## Source files

- `native/packages/native-textarea/src/index.ts`
- `native/packages/native-textarea/src/Textarea.tokens.ts`
- `native/packages/native-textarea/src/Textarea.tsx`
- `native/packages/native-textarea/src/TextareaField.tsx`
- `native/packages/native-textarea/package.json`
