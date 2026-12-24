# @virtari-packages/native-otp-input API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `OtpInput` (export) from `@virtari-packages/native-otp-input`; source: `native/packages/native-otp-input/src/index.ts`.
- `OtpInputProps` (type) from `@virtari-packages/native-otp-input`; source: `native/packages/native-otp-input/src/index.ts`.
- `OtpInputSize` (type) from `@virtari-packages/native-otp-input`; source: `native/packages/native-otp-input/src/index.ts`.
- `OtpInputType` (type) from `@virtari-packages/native-otp-input`; source: `native/packages/native-otp-input/src/index.ts`.

## Source type declarations

Source: `native/packages/native-otp-input/src/code.ts`

```tsx
export type OtpInputType = "numeric" | "alphanumeric" | "alphabetic";
```

Source: `native/packages/native-otp-input/src/OtpCell.tsx`

```tsx
export interface OtpCellProps {
  index: number;
  char: string;
  /** How many cells before this one were filled in the same change. */
  turn: number;
  size: number;
  active: boolean;
  status?: FieldStatus;
  disabled: boolean;
  readOnly: boolean;
  textStyle: TextStyle;
}
```

Source: `native/packages/native-otp-input/src/OtpCell.tsx`

```tsx
export function OtpCell({ index, char, turn, size, active, status, disabled, readOnly, textStyle }: OtpCellProps);
```

Source: `native/packages/native-otp-input/src/OtpInput.tokens.ts`

```tsx
export type OtpInputSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-otp-input/src/OtpInput.tsx`

```tsx
export interface OtpInputProps extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "maxLength" | "multiline" | "selection" | "secureTextEntry" | "style" | "ref"> {
  /** Number of cells. */
  length?: number;
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  /** Runs once each time the last empty cell is filled. */
  onComplete?: (value: string) => void;
  type?: OtpInputType;
  /** Shows dots, and hides the characters from screen readers too. */
  mask?: boolean;
  size?: OtpInputSize;
  /** The code was refused: the cells turn to the error color and shake once. */
  invalid?: boolean;
  /** The code was accepted: a hop runs through the cells and a check mark lands on the last one. */
  valid?: boolean;
  /** Spoken when `valid` turns on. */
  validLabel?: string;
  required?: boolean;
  disabled?: boolean;
  /** Name for screen readers. A surrounding field's label is used when this is left out. */
  label?: string;
  /** Turns Persian and Arabic digits into 0 to 9. */
  normalizeDigits?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-otp-input/src/OtpInput.tsx`

```tsx
export function OtpInput({
  length = 6, value: controlledValue, defaultValue = "", onChange, onComplete, type = "numeric", mask = false, size = "md",
  invalid: ownInvalid, valid = false, validLabel = "Code accepted", required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly, label, normalizeDigits = true,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onFocus, onBlur, onSelectionChange, style, ref, ...props
}: OtpInputProps);
```

## Source files

- `native/packages/native-otp-input/src/code.ts`
- `native/packages/native-otp-input/src/index.ts`
- `native/packages/native-otp-input/src/OtpCell.tsx`
- `native/packages/native-otp-input/src/OtpInput.tokens.ts`
- `native/packages/native-otp-input/src/OtpInput.tsx`
- `native/packages/native-otp-input/package.json`
