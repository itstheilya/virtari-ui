# @virtari-packages/native-input API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Input` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `TextControl` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputWrapper` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputIcon` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputGroup` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputAddon` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputWrapperProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputIconProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputGroupProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputAddonProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputAddonSide` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputShell` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputShellProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputAction` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputActionProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `INPUT_SIZES` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `inputFontSize` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputSize` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputType` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputField` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `InputFieldProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordInput` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthMeter` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordInputProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthMeterProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordInputField` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordInputFieldProps` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `analyzePasswordStrength` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `getPasswordStrength` (export) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordRequirementConfig` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordRequirementId` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthAnalysis` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthColor` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthLevel` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthOptions` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthRequirement` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthScore` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.
- `PasswordStrengthStandard` (type) from `@virtari-packages/native-input`; source: `native/packages/native-input/src/index.ts`.

## Source type declarations

Source: `native/packages/native-input/src/Input.tokens.ts`

```tsx
export type InputSize = Exclude<ControlSize, "3xl">;
```

Source: `native/packages/native-input/src/Input.tokens.ts`

```tsx
export function inputFontSize(theme: Theme, size: InputSize): number;
```

Source: `native/packages/native-input/src/Input.tokens.ts`

```tsx
export type InputType = "text" | "email" | "password" | "new-password" | "tel" | "url" | "number" | "decimal" | "search" | "one-time-code" | "name" | "username";
```

Source: `native/packages/native-input/src/Input.tokens.ts`

```tsx
export function strengthPaint({ color }: Theme, name: PasswordStrengthColor): { fill: string; text: string };
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export interface InputProps extends Omit<TextInputProps, "style" | "ref" | "editable" | "multiline" | "readOnly">, Pick<FieldControlProps, "invalid" | "required" | "disabled" | "readOnly"> {
  /** `md` is 44 points on touch. */
  size?: InputSize;
  /** Sets the keyboard, capitalisation, correction and autofill for a kind of value. Props given by hand win. */
  type?: InputType;
  /** Lays out the frame. Inside an `InputWrapper` or `InputGroup` it lays out the input's own box. */
  style?: StyleProp<ViewStyle>;
  /** Styles the text. */
  inputStyle?: StyleProp<TextStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export function Input({ style, ...props }: InputProps);
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export function TextControl({
  size = "md", type = "text", multiline = false, invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
  style, inputStyle, onFocus, onBlur, onSubmitEditing, returnKeyType, enterKeyHint, submitBehavior, ref, ...props
}: InputProps & { multiline?: boolean });
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export type InputWrapperProps = InputShellProps;
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export function InputWrapper(props: InputWrapperProps);
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export type InputGroupProps = InputShellProps;
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export function InputGroup(props: InputGroupProps);
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export interface InputIconProps {
  /** The edge it sits on. Without it, the first child is at the start and any other at the end. */
  side?: "start" | "end";
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export type InputAddonSide = "start" | "end";
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export interface InputAddonProps {
  side?: InputAddonSide;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-input/src/Input.tsx`

```tsx
export function InputAddon({ side = "start", style, children, ref }: InputAddonProps);
```

Source: `native/packages/native-input/src/InputAction.tsx`

```tsx
export interface InputActionProps {
  label: string;
  icon: IconComponent;
  onPress: () => void;
  /** Leaves, and takes no room, while false. */
  visible?: boolean;
  testID?: string;
}
```

Source: `native/packages/native-input/src/InputAction.tsx`

```tsx
export function InputAction({ label, icon, onPress, visible = true, testID }: InputActionProps);
```

Source: `native/packages/native-input/src/InputAction.tsx`

```tsx
export type TextTracker = { text: string; change(next: string): void };
```

Source: `native/packages/native-input/src/InputAction.tsx`

```tsx
export function trackedText(value: string | undefined, own: string, setOwn: (next: string) => void, onChangeText: ((next: string) => void) | undefined): TextTracker;
```

Source: `native/packages/native-input/src/InputField.tsx`

```tsx
export interface InputFieldProps extends FieldPart, Omit<InputProps, "style" | "ref"> {
  counter?: ReactNode;
  /** Counts the characters, against `maxLength` when there is one. */
  showCounter?: boolean;
  counterFormatter?: (current: number, maxLength?: number) => ReactNode;
  /** A clear button that buds off the field's end while there is text. */
  clearable?: boolean;
  /** Name of the clear button, in the app's language. */
  clearLabel?: string;
  /** Inside the frame before the text: an `Icon` without a size, or an `InputAddon`. */
  leftSection?: ReactNode;
  /** Inside the frame after the text. */
  rightSection?: ReactNode;
  /** Lays out the whole field. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-input/src/InputField.tsx`

```tsx
export function InputField({
  label, description, error, afterControl, requiredLabel, metaLayout, descriptionAlign, errorAlign, counterAlign, labelProps, labelPlacement,
  counter, showCounter = false, counterFormatter = defaultCounterFormatter, clearable = false, clearLabel = "Clear", leftSection, rightSection,
  invalid, required, disabled, readOnly, style, value, defaultValue, onChangeText, maxLength, size, ref, ...props
}: InputFieldProps);
```

Source: `native/packages/native-input/src/InputShell.tsx`

```tsx
export interface ShellState {
  size: InputSize;
  invalid: boolean;
  disabled: boolean;
  readOnly: boolean;
}
```

Source: `native/packages/native-input/src/InputShell.tsx`

```tsx
export interface InputShellProps extends Omit<ViewProps, "ref"> {
  /** Follows the input inside when not given. */
  size?: InputSize;
  /** Rows of text start at the top, for a textarea. */
  multiline?: boolean;
  frameStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-input/src/InputShell.tsx`

```tsx
export function InputShell({ size, multiline = false, style, frameStyle, children, ref, ...props }: InputShellProps);
```

Source: `native/packages/native-input/src/InputShell.tsx`

```tsx
export function iconSlot<T>(component: T): T;
```

Source: `native/packages/native-input/src/InputShell.tsx`

```tsx
export function ShellSlot({ children, style }: { children?: ReactNode; style?: StyleProp<ViewStyle> });
```

Source: `native/packages/native-input/src/PasswordInput.tsx`

```tsx
export interface PasswordStrengthMeterProps extends Omit<ViewProps, "ref"> {
  analysis: PasswordStrengthAnalysis;
  /** Title of the bar, and its name for screen readers. */
  label?: string;
  strengthFormatter?: (analysis: PasswordStrengthAnalysis) => string;
  showStrengthBar?: boolean;
  showRequirements?: boolean;
  showFeedback?: boolean;
  requirementsLabel?: ReactNode;
  /** Spoken after a requirement, in the app's language. */
  metLabel?: string;
  unmetLabel?: string;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-input/src/PasswordInput.tsx`

```tsx
export function PasswordStrengthMeter({
  analysis, label = "Password strength", strengthFormatter, showStrengthBar = true, showRequirements = false, showFeedback = false,
  requirementsLabel, metLabel = "met", unmetLabel = "not met", style, ref, ...props
}: PasswordStrengthMeterProps);
```

Source: `native/packages/native-input/src/PasswordInput.tsx`

```tsx
export interface PasswordInputProps extends Omit<InputProps, "type" | "secureTextEntry"> {
  /** The eye button. */
  revealable?: boolean;
  revealed?: boolean;
  defaultRevealed?: boolean;
  onRevealedChange?: (revealed: boolean) => void;
  /** On by default, for choosing a password. Turn it off for signing in. */
  showStrengthMeter?: boolean;
  showStrengthBar?: boolean;
  showRequirements?: boolean;
  showFeedback?: boolean;
  requirements?: PasswordRequirementConfig[];
  requirementsLabel?: ReactNode;
  strengthStandard?: PasswordStrengthStandard;
  /** Shortest acceptable password. It is judged by the meter; the input does not block shorter ones. */
  minLength?: number;
  strongLength?: number;
  strengthOptions?: PasswordStrengthOptions;
  strengthFormatter?: (analysis: PasswordStrengthAnalysis) => string;
  onStrengthChange?: (analysis: PasswordStrengthAnalysis) => void;
  strengthLabel?: string;
  strengthStyle?: StyleProp<ViewStyle>;
  showPasswordLabel?: string;
  hidePasswordLabel?: string;
  metLabel?: string;
  unmetLabel?: string;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-input/src/PasswordInput.tsx`

```tsx
export function PasswordInput({
  revealable = true, revealed, defaultRevealed = false, onRevealedChange, showStrengthMeter = true, showStrengthBar = true,
  showRequirements = false, showFeedback = false, requirements, requirementsLabel, strengthStandard, minLength, strongLength,
  strengthOptions, strengthFormatter, onStrengthChange, strengthLabel, strengthStyle, showPasswordLabel = "Show password",
  hidePasswordLabel = "Hide password", metLabel, unmetLabel, style, size, value, defaultValue, onChangeText, onSelectionChange, ref, ...props
}: PasswordInputProps);
```

Source: `native/packages/native-input/src/PasswordInputField.tsx`

```tsx
export interface PasswordInputFieldProps extends FieldPart, Omit<PasswordInputProps, "style" | "ref"> {
  counter?: ReactNode;
  showCounter?: boolean;
  counterFormatter?: (current: number, maxLength?: number) => ReactNode;
  /** Lays out the whole field. */
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-input/src/PasswordInputField.tsx`

```tsx
export function PasswordInputField({
  label, description, error, requiredLabel, metaLayout, descriptionAlign, errorAlign, counterAlign, labelProps, labelPlacement,
  counter, showCounter = false, counterFormatter = defaultCounterFormatter, invalid, required, disabled, readOnly, style,
  value, defaultValue, onChangeText, maxLength, ref, ...props
}: PasswordInputFieldProps);
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export type PasswordStrengthScore = 0 | 1 | 2 | 3 | 4;
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export type PasswordStrengthLevel =
  | "empty"
  | "weak"
  | "fair"
  | "good"
  | "strong";
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export type PasswordStrengthColor =
  | "neutral"
  | "danger"
  | "warning"
  | "primary"
  | "success";
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export type PasswordStrengthStandard = "basic" | "standard" | "strict";
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export type PasswordRequirementId =
  | "min-length"
  | "recommended-length"
  | "mixed-case"
  | "number"
  | "symbol"
  | "no-common-pattern";
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export type PasswordRequirementConfig =
  | PasswordRequirementId
  | {
      id: PasswordRequirementId;
      label?: string;
      enabled?: boolean;
    };
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export interface PasswordStrengthRequirement {
  id: PasswordRequirementId;
  label: string;
  met: boolean;
}
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export interface PasswordStrengthAnalysis {
  value: string;
  length: number;
  score: PasswordStrengthScore;
  percent: number;
  level: PasswordStrengthLevel;
  color: PasswordStrengthColor;
  label: string;
  feedback: string;
  isAcceptable: boolean;
  requirements: PasswordStrengthRequirement[];
}
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export interface PasswordStrengthOptions {
  standard?: PasswordStrengthStandard;
  minLength?: number;
  strongLength?: number;
  forbiddenValues?: string[];
  userInputs?: string[];
  labels?: Partial<Record<PasswordStrengthLevel, string>>;
  feedback?: Partial<Record<PasswordStrengthLevel, string>>;
  requirementLabels?: Partial<Record<PasswordRequirementId, string>>;
  requirements?: PasswordRequirementConfig[];
}
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export function analyzePasswordStrength(
  password: string,
  options: PasswordStrengthOptions = {},
): PasswordStrengthAnalysis;
```

Source: `native/packages/native-input/src/passwordStrength.ts`

```tsx
export function getPasswordStrength(
  password: string,
  options?: PasswordStrengthOptions,
): PasswordStrengthScore;
```

## Source files

- `native/packages/native-input/src/index.ts`
- `native/packages/native-input/src/Input.tokens.ts`
- `native/packages/native-input/src/Input.tsx`
- `native/packages/native-input/src/InputAction.tsx`
- `native/packages/native-input/src/InputField.tsx`
- `native/packages/native-input/src/InputShell.tsx`
- `native/packages/native-input/src/PasswordInput.tsx`
- `native/packages/native-input/src/PasswordInputField.tsx`
- `native/packages/native-input/src/passwordStrength.ts`
- `native/packages/native-input/package.json`
