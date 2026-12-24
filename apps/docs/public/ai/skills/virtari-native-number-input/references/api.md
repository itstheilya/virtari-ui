# @virtari-packages/native-number-input API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `NumberInput` (export) from `@virtari-packages/native-number-input`; source: `native/packages/native-number-input/src/index.ts`.
- `NumberInputProps` (type) from `@virtari-packages/native-number-input`; source: `native/packages/native-number-input/src/index.ts`.
- `NumberInputSize` (type) from `@virtari-packages/native-number-input`; source: `native/packages/native-number-input/src/index.ts`.
- `NumberInputStepper` (type) from `@virtari-packages/native-number-input`; source: `native/packages/native-number-input/src/index.ts`.

## Source type declarations

Source: `native/packages/native-number-input/src/DigitRoll.tsx`

```tsx
export interface Roll {
  from: string;
  to: string;
  direction: 1 | -1;
  id: number;
}
```

Source: `native/packages/native-number-input/src/DigitRoll.tsx`

```tsx
export function DigitRoll({ roll, textStyle, style }: { roll: Roll; textStyle: TextStyle; style: ViewStyle });
```

Source: `native/packages/native-number-input/src/number.ts`

```tsx
export interface NumberSymbols {
  /** Code point of the digit zero. */
  zero: number;
  decimal: string;
  /** False when no locale was given, so a comma from the phone's keypad still counts as a decimal mark. */
  known: boolean;
}
```

Source: `native/packages/native-number-input/src/number.ts`

```tsx
export function numberSymbols(locale?: string): NumberSymbols;
```

Source: `native/packages/native-number-input/src/number.ts`

```tsx
export function toDraft(text: string, symbols: NumberSymbols, pasted = false): string | null;
```

Source: `native/packages/native-number-input/src/number.ts`

```tsx
export function parseDraft(draft: string): number | undefined;
```

Source: `native/packages/native-number-input/src/NumberInput.tokens.ts`

```tsx
export type NumberInputSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
```

Source: `native/packages/native-number-input/src/NumberInput.tokens.ts`

```tsx
export type NumberInputStepper = "inline" | "end";
```

Source: `native/packages/native-number-input/src/NumberInput.tsx`

```tsx
export interface NumberInputProps extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "style" | "ref"> {
  /** `undefined` is an empty field. Passing the prop at all makes the field controlled. */
  value?: number;
  defaultValue?: number;
  onChange?: (value: number | undefined) => void;
  min?: number;
  max?: number;
  step?: number;
  /** Decimal places. `0` shows the plain number pad. */
  precision?: number;
  /** Bring a typed number back between `min` and `max` when the field is left. */
  clampOnBlur?: boolean;
  size?: NumberInputSize;
  stepper?: NumberInputStepper;
  /** Lets the number be dragged sideways to change it, while it is not being typed in. */
  scrub?: boolean;
  /** Digits and decimal mark to show, as a BCP 47 tag such as `fa` or `de`. Any script can be typed either way. */
  locale?: string;
  /** What a screen reader says for the value, such as "3 guests". */
  formatValue?: (value: number) => string;
  incrementLabel?: string;
  decrementLabel?: string;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-number-input/src/NumberInput.tsx`

```tsx
export function NumberInput(allProps: NumberInputProps);
```

Source: `native/packages/native-number-input/src/StepButton.tsx`

```tsx
export interface StepButtonProps {
  direction: 1 | -1;
  label: string;
  disabled: boolean;
  width: number;
  iconSize: number;
  /** Outer corners, so the pressed fill follows the field. */
  corners: ViewStyle;
  divider: "start" | "end";
  /** Returns false when there is nowhere left to go. */
  onStep: (direction: 1 | -1, held: boolean) => boolean;
  onRelease: () => void;
}
```

Source: `native/packages/native-number-input/src/StepButton.tsx`

```tsx
export function StepButton({ direction, label, disabled, width, iconSize, corners, divider, onStep, onRelease }: StepButtonProps);
```

## Source files

- `native/packages/native-number-input/src/DigitRoll.tsx`
- `native/packages/native-number-input/src/index.ts`
- `native/packages/native-number-input/src/number.ts`
- `native/packages/native-number-input/src/NumberInput.tokens.ts`
- `native/packages/native-number-input/src/NumberInput.tsx`
- `native/packages/native-number-input/src/StepButton.tsx`
- `native/packages/native-number-input/package.json`
