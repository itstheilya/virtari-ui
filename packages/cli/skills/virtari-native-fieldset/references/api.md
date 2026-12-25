# @virtari-packages/native-fieldset API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Fieldset` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldsetLegend` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldsetDescription` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldsetProps` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldsetLegendProps` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldsetDescriptionProps` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `Field` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldMessage` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `hasFieldContent` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldProps` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldMessageProps` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldGrid` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldSpan` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `columnsThatFit` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldGridProps` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FIELD_LAYOUT` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldLabelPlacement` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldMetaAlign` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FieldMetaLayout` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `useFailedCheckShake` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FormScopeContext` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FormScopePlaceProvider` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `inReadingOrder` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `useFormScope` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `useFormScopeField` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `useFormScopePlace` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FormScope` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FormScopeEntry` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FormScopeFieldOptions` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `FormScopePlace` (type) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `useTextStart` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.
- `useFieldTarget` (export) from `@virtari-packages/native-fieldset`; source: `native/packages/native-fieldset/src/index.ts`.

## Source type declarations

Source: `native/packages/native-fieldset/src/Field.tsx`

```tsx
export function hasFieldContent(value: ReactNode | undefined): boolean;
```

Source: `native/packages/native-fieldset/src/Field.tsx`

```tsx
export interface FieldMessageProps {
  /** The error. Nothing is drawn, and nothing is spoken, while it is empty. */
  children?: ReactNode;
  align?: FieldMetaAlign;
  /** Space above the words, which closes with them. */
  gap?: number;
  nativeID?: string;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-fieldset/src/Field.tsx`

```tsx
export function FieldMessage({ children, align = "start", gap, nativeID, style }: FieldMessageProps);
```

Source: `native/packages/native-fieldset/src/Field.tsx`

```tsx
export interface FieldProps extends Omit<ViewProps, "children" | "ref"> {
  children: ReactNode;
  label?: ReactNode;
  /** Helper words. Spoken as the control's hint. */
  description?: ReactNode;
  /** Error words. A field with an error is invalid unless `invalid` says otherwise. */
  error?: ReactNode;
  counter?: ReactNode;
  /** Sits between the control and the helper text, such as a strength meter. */
  afterControl?: ReactNode;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  /** Spoken with the hint of a required control, in the app's language. */
  requiredLabel?: string;
  /** `inline` puts the description, error and counter in one row. */
  metaLayout?: FieldMetaLayout;
  descriptionAlign?: FieldMetaAlign;
  errorAlign?: FieldMetaAlign;
  counterAlign?: FieldMetaAlign;
  labelProps?: Omit<LabelProps, "children">;
  /** `side` puts the label beside the control; `auto` does so only while the field itself is wide enough. Default `top`. */
  labelPlacement?: FieldLabelPlacement;
  controlStyle?: StyleProp<ViewStyle>;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-fieldset/src/Field.tsx`

```tsx
export function Field({
  children, label, description, error, counter, afterControl, invalid, required = false, disabled, readOnly, requiredLabel = "required",
  metaLayout = "stacked", descriptionAlign = "start", errorAlign = "start", counterAlign = "end", labelProps, labelPlacement = "top", controlStyle, style, onLayout, ref, ...props
}: FieldProps);
```

Source: `native/packages/native-fieldset/src/FieldGrid.tsx`

```tsx
export interface FieldGridProps extends Omit<ViewProps, "ref"> {
  /** Most columns. Fewer are used while a column would be narrower than `minColumnWidth`. Default 2. */
  columns?: number;
  /** Narrowest a column may get, in points. Default 240. */
  minColumnWidth?: number;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-fieldset/src/FieldGrid.tsx`

```tsx
export function FieldGrid({ columns = 2, minColumnWidth = FIELD_LAYOUT.column, style, children, onLayout, ref, ...props }: FieldGridProps);
```

Source: `native/packages/native-fieldset/src/FieldGrid.tsx`

```tsx
export function FieldSpan({ children }: { children?: ReactNode });
```

Source: `native/packages/native-fieldset/src/Fieldset.tokens.ts`

```tsx
export type FieldMetaLayout = "stacked" | "inline";
```

Source: `native/packages/native-fieldset/src/Fieldset.tokens.ts`

```tsx
export type FieldMetaAlign = "start" | "end";
```

Source: `native/packages/native-fieldset/src/Fieldset.tokens.ts`

```tsx
export type FieldLabelPlacement = "top" | "side" | "auto";
```

Source: `native/packages/native-fieldset/src/Fieldset.tokens.ts`

```tsx
export interface GroupState { invalid: boolean; disabled: boolean }
```

Source: `native/packages/native-fieldset/src/Fieldset.tsx`

```tsx
export interface FieldsetProps extends Omit<ViewProps, "ref"> {
  /** Marks every field inside as invalid. */
  invalid?: boolean;
  /** Disables every control inside. */
  disabled?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-fieldset/src/Fieldset.tsx`

```tsx
export function Fieldset({ invalid, disabled, style, children, ref, ...props }: FieldsetProps);
```

Source: `native/packages/native-fieldset/src/Fieldset.tsx`

```tsx
export interface FieldsetLegendProps extends Omit<TextProps, "ref"> {
  /** Adds the required marker after the words. */
  required?: boolean;
  requiredIndicator?: ReactNode;
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-fieldset/src/Fieldset.tsx`

```tsx
export function FieldsetLegend({ required = false, requiredIndicator = "*", style, children, ref, ...props }: FieldsetLegendProps);
```

Source: `native/packages/native-fieldset/src/Fieldset.tsx`

```tsx
export interface FieldsetDescriptionProps extends Omit<TextProps, "ref"> {
  ref?: Ref<TextRef>;
}
```

Source: `native/packages/native-fieldset/src/Fieldset.tsx`

```tsx
export function FieldsetDescription({ style, children, ref, ...props }: FieldsetDescriptionProps);
```

Source: `native/packages/native-fieldset/src/formScope.ts`

```tsx
export interface FormScopeEntry {
  focus(): void;
  /** The host node, used to keep fields in reading order when the platform can compare positions. */
  node(): unknown;
  invalid(): boolean;
  /** False for a control that cannot take focus now. It is skipped. */
  enabled(): boolean;
  /** The `Field` or `FormItem` around it: what to bring into view with it, and what to say. */
  field?(): FormScopePlace | null;
}
```

Source: `native/packages/native-fieldset/src/formScope.ts`

```tsx
export interface FormScopePlace {
  node(): unknown;
  invalid(): boolean;
  /** Its label and error, for an announcement. */
  words(): string;
  /** A text field inside it has registered itself, so it is reached through that. */
  hasText(): boolean;
}
```

Source: `native/packages/native-fieldset/src/formScope.ts`

```tsx
export interface FormScope {
  register(entry: FormScopeEntry): () => void;
  /** Focuses the field after this one. False when there is none. */
  focusNext(entry: FormScopeEntry): boolean;
  hasNext(entry: FormScopeEntry): boolean;
  submit(): void;
  /** Counts submit attempts, so a field that is still invalid can say so again. */
  attempt: number;
  registerPlace?(place: FormScopePlace): () => void;
  /** Scrolls the form's scroller, when it has one, until the node is in view. */
  reveal?(node: unknown): void;
  /** A scroller inside the form offers its `reveal` here. */
  setScroller?(reveal: ((node: unknown) => void) | null): void;
}
```

Source: `native/packages/native-fieldset/src/formScope.ts`

```tsx
export function inReadingOrder<T extends { node(): unknown }>(entries: T[]): T[];
```

Source: `native/packages/native-fieldset/src/formScope.ts`

```tsx
export function useFormScopePlace(node: () => unknown, invalid: boolean, words: string);
```

Source: `native/packages/native-fieldset/src/formScope.ts`

```tsx
export interface FormScopeFieldOptions {
  focus: () => void;
  node: () => unknown;
  invalid: boolean;
  enabled: boolean;
}
```

Source: `native/packages/native-fieldset/src/formScope.ts`

```tsx
export function useFormScopeField({ focus, node, invalid, enabled }: FormScopeFieldOptions);
```

Source: `native/packages/native-fieldset/src/textStart.ts`

```tsx
export function useTextStart(): "left" | "right";
```

Source: `native/packages/native-fieldset/src/useFailedCheckShake.ts`

```tsx
export function useFailedCheckShake(invalid: boolean, ready = true);
```

Source: `native/packages/native-fieldset/src/useFieldTarget.ts`

```tsx
export function useFieldTarget(input: RefObject<TextInputRef | null>, { invalid, disabled, readOnly }: { invalid: boolean; disabled: boolean; readOnly: boolean });
```

## Source files

- `native/packages/native-fieldset/src/Field.tsx`
- `native/packages/native-fieldset/src/FieldGrid.tsx`
- `native/packages/native-fieldset/src/Fieldset.tokens.ts`
- `native/packages/native-fieldset/src/Fieldset.tsx`
- `native/packages/native-fieldset/src/formScope.ts`
- `native/packages/native-fieldset/src/index.ts`
- `native/packages/native-fieldset/src/textStart.ts`
- `native/packages/native-fieldset/src/useFailedCheckShake.ts`
- `native/packages/native-fieldset/src/useFieldTarget.ts`
- `native/packages/native-fieldset/package.json`
