# @virtari-packages/native-phone-input API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `PhoneInput` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `PhoneInputProps` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `PhoneInputCountrySelect` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `PhoneInputCountrySelectProps` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `usePhoneInput` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `UsePhoneInputProps` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `isValidPhone` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `normalizeDigits` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `toE164` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `PhoneInputValue` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `countries` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `countriesByCode` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `dialCodeToCountries` (export) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `CountryCode` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `CountryEntry` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `PhoneLocale` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `PhoneInputLabels` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.
- `PhoneInputSize` (type) from `@virtari-packages/native-phone-input`; source: `native/packages/native-phone-input/src/index.ts`.

## Source type declarations

Source: `native/packages/native-phone-input/src/countries.ts`

```tsx
export type CountryCode = (typeof rows)[number][0];
```

Source: `native/packages/native-phone-input/src/countries.ts`

```tsx
export type PhoneLocale = "en" | "fa" | "ar";
```

Source: `native/packages/native-phone-input/src/countries.ts`

```tsx
export interface CountryEntry {
  code: CountryCode;
  dialCode: string;
  names: { en: string; fa: string; ar: string; native: string };
  /** 0 is the main country of a shared calling code. */
  priority: number;
}
```

Source: `native/packages/native-phone-input/src/countries.ts`

```tsx
export function orderedCountries(locale: PhoneLocale, preferred: readonly CountryCode[] = [], allowed?: readonly CountryCode[]);
```

Source: `native/packages/native-phone-input/src/countries.ts`

```tsx
export function searchCountries(list: readonly CountryEntry[], query: string);
```

Source: `native/packages/native-phone-input/src/CountrySheet.tsx`

```tsx
export interface CountrySheetProps {
  open: boolean;
  onClose: () => void;
  country: CountryCode;
  onSelect: (code: CountryCode) => void;
  items: readonly CountryEntry[];
  /** How many items at the start are the preferred ones. */
  pinned: number;
  locale: PhoneLocale;
  labels: PhoneInputLabels;
  triggerRef: { current: ViewRef | null };
}
```

Source: `native/packages/native-phone-input/src/CountrySheet.tsx`

```tsx
export function CountrySheet({ open, onClose, country, onSelect, items, pinned, locale, labels, triggerRef }: CountrySheetProps);
```

Source: `native/packages/native-phone-input/src/labels.ts`

```tsx
export interface PhoneInputLabels {
  /** Names the country button and titles the sheet. */
  country: string;
  search: string;
  clearSearch: string;
  empty: string;
  close: string;
}
```

Source: `native/packages/native-phone-input/src/phone.ts`

```tsx
export function toE164(value: string, country: CountryCode): string | null;
```

Source: `native/packages/native-phone-input/src/phone.ts`

```tsx
export interface PhoneInputValue {
  country: CountryCode;
  /** As shown in the field, spaced for the country. */
  national: string;
  /** `+14155552671`, or null until the number is complete and valid. */
  e164: string | null;
  isValid: boolean;
}
```

Source: `native/packages/native-phone-input/src/phone.ts`

```tsx
export function readPhone(raw: string, selected: CountryCode, allowed?: readonly CountryCode[]): PhoneInputValue;
```

Source: `native/packages/native-phone-input/src/phone.ts`

```tsx
export function afterEdit(before: string, after: string): string;
```

Source: `native/packages/native-phone-input/src/PhoneInput.tokens.ts`

```tsx
export type PhoneInputSize = "2xs" | "xs" | "sm" | "md" | "lg" | "xl" | "2xl";
```

Source: `native/packages/native-phone-input/src/PhoneInput.tsx`

```tsx
export interface PhoneInputProps
  extends Omit<TextInputProps, "value" | "defaultValue" | "onChange" | "onChangeText" | "editable" | "multiline" | "style" | "ref">,
    Pick<PhoneInputCountrySelectProps, "allowedCountries" | "preferredCountries" | "locale" | "labels" | "searchPlaceholder" | "label"> {
  /** E.164 (`+14155552671`) or a national number. */
  value?: string;
  defaultValue?: string;
  /** Used until the number says otherwise. */
  defaultCountry?: CountryCode;
  /** Runs on every edit and on a new country. */
  onChange?: (next: PhoneInputValue) => void;
  onValidityChange?: (isValid: boolean) => void;
  /** Turns Persian and Arabic digits into 0 to 9. */
  normalizeDigits?: boolean;
  size?: PhoneInputSize;
  invalid?: boolean;
  required?: boolean;
  disabled?: boolean;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<TextInputRef>;
}
```

Source: `native/packages/native-phone-input/src/PhoneInput.tsx`

```tsx
export function PhoneInput({
  value, defaultValue, defaultCountry, allowedCountries, preferredCountries, onChange, onValidityChange, normalizeDigits = true, locale, labels, searchPlaceholder, label,
  size = "md", invalid: ownInvalid, required: ownRequired, disabled: ownDisabled, readOnly: ownReadOnly,
  accessibilityLabel, accessibilityLabelledBy, accessibilityHint, onFocus, onBlur, onSubmitEditing, style, ref, ...props
}: PhoneInputProps);
```

Source: `native/packages/native-phone-input/src/PhoneInputCountrySelect.tsx`

```tsx
export interface PhoneInputCountrySelectProps {
  country: CountryCode;
  onCountryChange: (code: CountryCode) => void;
  size?: PhoneInputSize;
  /** Pinned to the top of the list. */
  preferredCountries?: CountryCode[];
  /** Leaves only these in the list. */
  allowedCountries?: CountryCode[];
  /** Language of the country names and the built-in words. */
  locale?: PhoneLocale;
  labels?: Partial<PhoneInputLabels>;
  searchPlaceholder?: string;
  disabled?: boolean;
  /** Draws the button's content yourself. */
  renderTrigger?: (entry: CountryEntry, open: boolean) => ReactNode;
  /** What the number is for, read before the country. */
  label?: string;
  style?: StyleProp<ViewStyle>;
}
```

Source: `native/packages/native-phone-input/src/PhoneInputCountrySelect.tsx`

```tsx
export function PhoneInputCountrySelect({
  country, onCountryChange, size = "md", preferredCountries, allowedCountries, locale = "en", labels, searchPlaceholder, disabled: ownDisabled, renderTrigger, label, style,
}: PhoneInputCountrySelectProps);
```

Source: `native/packages/native-phone-input/src/usePhoneInput.ts`

```tsx
export interface UsePhoneInputProps {
  /** E.164 (`+14155552671`) or a national number. */
  value?: string;
  defaultValue?: string;
  defaultCountry?: CountryCode;
  allowedCountries?: readonly CountryCode[];
  onChange?: (next: PhoneInputValue) => void;
  onValidityChange?: (isValid: boolean) => void;
  /** Turns Persian and Arabic digits into 0 to 9. */
  normalize?: boolean;
}
```

Source: `native/packages/native-phone-input/src/usePhoneInput.ts`

```tsx
export function usePhoneInput({ value, defaultValue = "", defaultCountry, allowedCountries, onChange, onValidityChange, normalize = true }: UsePhoneInputProps);
```

## Source files

- `native/packages/native-phone-input/src/countries.ts`
- `native/packages/native-phone-input/src/CountrySheet.tsx`
- `native/packages/native-phone-input/src/generated/countries.ts`
- `native/packages/native-phone-input/src/index.ts`
- `native/packages/native-phone-input/src/labels.ts`
- `native/packages/native-phone-input/src/phone.ts`
- `native/packages/native-phone-input/src/PhoneInput.tokens.ts`
- `native/packages/native-phone-input/src/PhoneInput.tsx`
- `native/packages/native-phone-input/src/PhoneInputCountrySelect.tsx`
- `native/packages/native-phone-input/src/usePhoneInput.ts`
- `native/packages/native-phone-input/package.json`
