# @virtari-packages/native-form API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Form` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormScrollView` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `offsetToReveal` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormScrollViewProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormField` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormFieldControl` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormFieldProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormFieldRenderProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormItem` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormLabel` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormControl` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormDescription` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormMessage` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormItemProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormLabelProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormControlProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormDescriptionProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormMessageProps` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormItemOrientation` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `useFormField` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `useFormMethods` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `useFormSubmit` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `UseFormFieldReturn` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `useLocalForm` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `LocalFormErrors` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `LocalFormOptions` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormFieldContext` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormItemContext` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormScrollContext` (export) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormScroll` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormFieldContextValue` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormFieldError` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormFieldState` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormItemContextValue` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.
- `FormMethods` (type) from `@virtari-packages/native-form`; source: `native/packages/native-form/src/index.ts`.

## Source type declarations

Source: `native/packages/native-form/src/context.ts`

```tsx
export interface FormMethods {
  register?: (name: any, options?: any) => { name: string; onChange: (event: any) => any; onBlur: (event: any) => any; ref: (instance: any) => void };
  watch?: (...args: any[]) => any;
  getValues?: (...args: any[]) => any;
  getFieldState?: (name: any, formState?: any) => FormFieldState;
  formState?: { errors?: any; submitCount?: number; isSubmitting?: boolean; [key: string]: any };
  /** react-hook-form 7.55 and later. Used to re-render a field without waiting for the form's owner. */
  subscribe?: (options: any) => () => void;
  [key: string]: any;
}
```

Source: `native/packages/native-form/src/context.ts`

```tsx
export interface FormFieldError { type?: string; message?: string }
```

Source: `native/packages/native-form/src/context.ts`

```tsx
export interface FormFieldState {
  invalid: boolean;
  isDirty: boolean;
  isTouched: boolean;
  error?: FormFieldError;
}
```

Source: `native/packages/native-form/src/context.ts`

```tsx
export interface FormScroll { reveal(node: unknown): void }
```

Source: `native/packages/native-form/src/context.ts`

```tsx
export interface FormFieldContextValue { name: string }
```

Source: `native/packages/native-form/src/context.ts`

```tsx
export interface FormItemContextValue {
  /** Stable id base. The label's `nativeID` derives from it. */
  id: string;
  required: boolean;
  disabled: boolean;
  requiredLabel: string;
  label: string;
  description: string;
  /** Words of a message given as children, when the form state has no error of its own. */
  message: string;
  setLabel(words: string): void;
  setDescription(words: string): void;
  setMessage(words: string): void;
}
```

Source: `native/packages/native-form/src/Form.tokens.ts`

```tsx
export type FormItemOrientation = "vertical" | "horizontal";
```

Source: `native/packages/native-form/src/Form.tsx`

```tsx
export interface FormProps extends FormMethods {
  /**
   * Runs when the return key is pressed in the last field, and from `useFormSubmit()`.
   * With react-hook-form: `onSubmit={methods.handleSubmit(save)}`.
   */
  onSubmit?: () => unknown;
  /** After a failed submit, scroll the first invalid field into view, and focus it when it is a text field. */
  focusFirstInvalid?: boolean;
  children?: ReactNode;
}
```

Source: `native/packages/native-form/src/Form.tsx`

```tsx
export function Form({ onSubmit, focusFirstInvalid = true, children, ...methods }: FormProps);
```

Source: `native/packages/native-form/src/FormField.tsx`

```tsx
export interface FormFieldControl {
  name: string;
  value: unknown;
  /** Takes the new value: pass it to `onChangeText`, `onValueChange` or `onCheckedChange`. */
  onChange(value: unknown): void;
  onBlur(): void;
  /** Give it to the control, so a failed submit can focus it. */
  ref(instance: unknown): void;
  disabled?: boolean;
}
```

Source: `native/packages/native-form/src/FormField.tsx`

```tsx
export interface FormFieldRenderProps {
  field: FormFieldControl;
  fieldState: FormFieldState;
  formState: NonNullable<FormMethods["formState"]>;
}
```

Source: `native/packages/native-form/src/FormField.tsx`

```tsx
export interface FormFieldProps {
  name: string;
  /** Validation rules, in the form library's own shape. */
  rules?: Record<string, unknown>;
  /** Used while the form has no value for this name. */
  defaultValue?: unknown;
  disabled?: boolean;
  render(props: FormFieldRenderProps): ReactElement;
}
```

Source: `native/packages/native-form/src/FormField.tsx`

```tsx
export function FormField({ name, rules, defaultValue, disabled, render }: FormFieldProps);
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export interface FormItemProps extends Omit<ViewProps, "ref"> {
  /** `horizontal` puts the label and one compact control, such as a switch, in a row. */
  orientation?: FormItemOrientation;
  /** For a vertical item: `side` puts the label beside the control, `auto` only while the item itself is wide enough. Default `top`. */
  labelPlacement?: FieldLabelPlacement;
  required?: boolean;
  disabled?: boolean;
  /** Spoken with the hint of a required control, in the app's language. */
  requiredLabel?: string;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export function FormItem({
  orientation = "vertical", labelPlacement = "top", required = false, disabled = false, requiredLabel = "required", style, children, onLayout, ref, ...props
}: FormItemProps);
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export type FormLabelProps = LabelProps;
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export function FormLabel({ style, children, ...props }: FormLabelProps);
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export interface FormControlProps { children?: ReactNode }
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export function FormControl({ children }: FormControlProps);
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export interface FormDescriptionProps extends Omit<TextProps, "ref"> {
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export function FormDescription({ style, children, ref, ...props }: FormDescriptionProps);
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export interface FormMessageProps extends Omit<FieldMessageProps, "children"> {
  /** Shown in place of the form's own error. Without either, nothing is drawn. */
  children?: ReactNode;
}
```

Source: `native/packages/native-form/src/FormItem.tsx`

```tsx
export function FormMessage({ children, style, ...props }: FormMessageProps);
```

Source: `native/packages/native-form/src/FormScrollView.tsx`

```tsx
export interface FormScrollViewProps extends ScrollViewProps {
  ref?: Ref<ScrollViewRef>;
}
```

Source: `native/packages/native-form/src/FormScrollView.tsx`

```tsx
export function offsetToReveal(top: number, bottom: number, offset: number, visible: number): number | null;
```

Source: `native/packages/native-form/src/FormScrollView.tsx`

```tsx
export function FormScrollView({ contentContainerStyle, onScroll, onLayout, children, ref, ...props }: FormScrollViewProps);
```

Source: `native/packages/native-form/src/use-form-field.ts`

```tsx
export interface UseFormFieldReturn {
  id: string;
  name: string;
  /** `nativeID` of the label. */
  formLabelId: string;
  error: FormFieldError | undefined;
  invalid: boolean;
  isDirty: boolean;
  isTouched: boolean;
}
```

Source: `native/packages/native-form/src/use-form-field.ts`

```tsx
export function useFormMethods(): FormMethods;
```

Source: `native/packages/native-form/src/use-form-field.ts`

```tsx
export function useFormChanges(methods: FormMethods, name: string);
```

Source: `native/packages/native-form/src/use-form-field.ts`

```tsx
export function useFormField(): UseFormFieldReturn;
```

Source: `native/packages/native-form/src/use-form-field.ts`

```tsx
export function useFormSubmit(): () => void;
```

Source: `native/packages/native-form/src/useLocalForm.ts`

```tsx
export type LocalFormErrors<V> = Partial<Record<keyof V & string, string | undefined | null | false>>;
```

Source: `native/packages/native-form/src/useLocalForm.ts`

```tsx
export interface LocalFormOptions<V> {
  defaultValues: V;
  /** Returns a message for each value that is wrong. Runs on submit, and on every change after the first submit. */
  validate?: (values: V) => LocalFormErrors<V> | undefined;
}
```

Source: `native/packages/native-form/src/useLocalForm.ts`

```tsx
export function useLocalForm<V extends Record<string, unknown>>({ defaultValues, validate }: LocalFormOptions<V>);
```

## Source files

- `native/packages/native-form/src/context.ts`
- `native/packages/native-form/src/Form.tokens.ts`
- `native/packages/native-form/src/Form.tsx`
- `native/packages/native-form/src/FormField.tsx`
- `native/packages/native-form/src/FormItem.tsx`
- `native/packages/native-form/src/FormScrollView.tsx`
- `native/packages/native-form/src/index.ts`
- `native/packages/native-form/src/use-form-field.ts`
- `native/packages/native-form/src/useLocalForm.ts`
- `native/packages/native-form/package.json`
