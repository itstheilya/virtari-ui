# @virtari-packages/native-accordion API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Accordion` (export) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionContent` (export) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionItem` (export) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionTrigger` (export) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionContentProps` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionIconPosition` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionIconType` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionItemProps` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionMultipleProps` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionProps` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionSingleProps` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionTriggerProps` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `FAQAccordion` (export) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `FAQAccordionProps` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `FAQItem` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionColor` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionSize` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.
- `AccordionVariant` (type) from `@virtari-packages/native-accordion`; source: `native/packages/native-accordion/src/index.ts`.

## Source type declarations

Source: `native/packages/native-accordion/src/Accordion.tokens.ts`

```tsx
export type AccordionVariant = "plain" | "bordered" | "separated" | "filled" | "ghost" | "contained";
```

Source: `native/packages/native-accordion/src/Accordion.tokens.ts`

```tsx
export type AccordionSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-accordion/src/Accordion.tokens.ts`

```tsx
export type AccordionColor = "neutral" | Exclude<Intent, "info">;
```

Source: `native/packages/native-accordion/src/Accordion.tokens.ts`

```tsx
export function accordionPaint({ color }: Theme, name: AccordionColor);
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export type AccordionIconType = "chevron" | "plus-minus" | "arrow" | "caret" | "none";
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export type AccordionIconPosition = "start" | "end";
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export interface AccordionSingleProps extends AccordionBaseProps {
  type: "single";
  /** The open item, or an empty string for none. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (value: string) => void;
  /** Lets the open item close again. */
  collapsible?: boolean;
}
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export interface AccordionMultipleProps extends AccordionBaseProps {
  type: "multiple";
  value?: string[];
  defaultValue?: string[];
  onValueChange?: (value: string[]) => void;
}
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export type AccordionProps = AccordionSingleProps | AccordionMultipleProps;
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export function Accordion(all: AccordionProps);
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export interface AccordionItemProps extends Omit<ViewProps, "ref" | "role"> {
  value: string;
  disabled?: boolean;
  /** Overrides the group's color for this row. */
  color?: AccordionColor;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export function AccordionItem({ value, disabled: own, color: ownColor, style, children, ...props }: AccordionItemProps);
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export interface AccordionTriggerProps extends Omit<PressableProps, "children" | "asChild"> {
  iconType?: AccordionIconType;
  iconPosition?: AccordionIconPosition;
  children?: ReactNode;
}
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export function AccordionTrigger({ iconType, iconPosition, disabled, onPress, style, children, ...props }: AccordionTriggerProps);
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export interface AccordionContentProps {
  /** Keeps closed content mounted, so its state survives. */
  forceMount?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
```

Source: `native/packages/native-accordion/src/Accordion.tsx`

```tsx
export function AccordionContent({ forceMount, style, children }: AccordionContentProps);
```

Source: `native/packages/native-accordion/src/FAQAccordion.tsx`

```tsx
export interface FAQItem {
  id: string;
  question: string;
  answer: ReactNode;
}
```

Source: `native/packages/native-accordion/src/FAQAccordion.tsx`

```tsx
export interface FAQAccordionProps extends Omit<AccordionMultipleProps, "type" | "value" | "defaultValue" | "onValueChange" | "children"> {
  items: FAQItem[];
  /** Ids that start open. */
  defaultOpen?: string[];
  /** Several answers may be open, so they can be compared. Default true. */
  allowMultiple?: boolean;
}
```

Source: `native/packages/native-accordion/src/FAQAccordion.tsx`

```tsx
export function FAQAccordion({ items, defaultOpen = [], allowMultiple = true, variant = "contained", iconType = "plus-minus", ...props }: FAQAccordionProps);
```

## Source files

- `native/packages/native-accordion/src/Accordion.tokens.ts`
- `native/packages/native-accordion/src/Accordion.tsx`
- `native/packages/native-accordion/src/FAQAccordion.tsx`
- `native/packages/native-accordion/src/index.ts`
- `native/packages/native-accordion/package.json`
