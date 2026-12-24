# @virtari-packages/native-tag-input API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `TagInput` (export) from `@virtari-packages/native-tag-input`; source: `native/packages/native-tag-input/src/index.ts`.
- `TagInputLabels` (type) from `@virtari-packages/native-tag-input`; source: `native/packages/native-tag-input/src/index.ts`.
- `TagInputProps` (type) from `@virtari-packages/native-tag-input`; source: `native/packages/native-tag-input/src/index.ts`.
- `TagRejection` (type) from `@virtari-packages/native-tag-input`; source: `native/packages/native-tag-input/src/index.ts`.
- `TagInputSize` (type) from `@virtari-packages/native-tag-input`; source: `native/packages/native-tag-input/src/index.ts`.

## Source type declarations

Source: `native/packages/native-tag-input/src/Tag.tsx`

```tsx
export interface TagProps {
  tag: string;
  metrics: (typeof TAG_INPUT_SIZES)["md"];
  height: number;
  /** Lands with a spring. False for the tags a field starts with. */
  arriving: boolean;
  /** Changes when this tag was typed again, to point it out. */
  pulse: number;
  disabled: boolean;
  removeLabel: string;
  onRemove?: () => void;
}
```

Source: `native/packages/native-tag-input/src/Tag.tsx`

```tsx
export function Tag({ tag, metrics, height, arriving, pulse, disabled, removeLabel, onRemove }: TagProps);
```

Source: `native/packages/native-tag-input/src/TagInput.tokens.ts`

```tsx
export type TagInputSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-tag-input/src/TagInput.tsx`

```tsx
export type TagRejection = "duplicate" | "limit" | "invalid";
```

Source: `native/packages/native-tag-input/src/TagInput.tsx`

```tsx
export interface TagInputLabels {
  /** Name of a tag's remove button. */
  remove: (tag: string) => string;
  /** The rest are spoken when something happened. */
  added: (tag: string) => string;
  removed: (tag: string) => string;
  /** `message` is what `validate` returned. */
  rejected: (tag: string, reason: TagRejection, message?: string) => string;
}
```

Source: `native/packages/native-tag-input/src/TagInput.tsx`

```tsx
export interface TagInputProps extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "multiline" | "style" | "ref"> {
  value?: string[];
  defaultValue?: string[];
  onChange?: (tags: string[]) => void;
  maxTags?: number;
  allowDuplicates?: boolean;
  /** Return true to accept, or a message that says what is wrong. */
  validate?: (tag: string) => boolean | string;
  /** Runs when a tag is refused. Show `message` as the field's error. */
  onInvalidTag?: (tag: string, reason: TagRejection, message?: string) => void;
  /** Characters that finish a tag, besides the return key. */
  delimiters?: string[];
  /** Turns leftover text into a tag when the field is left. */
  addOnBlur?: boolean;
  size?: TagInputSize;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  labels?: Partial<TagInputLabels>;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-tag-input/src/TagInput.tsx`

```tsx
export function TagInput({
  value: controlledValue, defaultValue = NONE, onChange, maxTags, allowDuplicates = false, validate, onInvalidTag, delimiters = COMMAS, addOnBlur = true,
  size = "md", invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, labels, placeholder,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onFocus, onBlur, onKeyPress, onSubmitEditing, style, ref, ...props
}: TagInputProps);
```

Source: `native/packages/native-tag-input/src/useShake.ts`

```tsx
export function useShake(failed: boolean);
```

## Source files

- `native/packages/native-tag-input/src/index.ts`
- `native/packages/native-tag-input/src/Tag.tsx`
- `native/packages/native-tag-input/src/TagInput.tokens.ts`
- `native/packages/native-tag-input/src/TagInput.tsx`
- `native/packages/native-tag-input/src/useShake.ts`
- `native/packages/native-tag-input/package.json`
