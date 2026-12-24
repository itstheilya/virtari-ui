# @virtari-packages/native-collapsible API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Collapsible` (export) from `@virtari-packages/native-collapsible`; source: `native/packages/native-collapsible/src/index.ts`.
- `CollapsibleContent` (export) from `@virtari-packages/native-collapsible`; source: `native/packages/native-collapsible/src/index.ts`.
- `CollapsibleTrigger` (export) from `@virtari-packages/native-collapsible`; source: `native/packages/native-collapsible/src/index.ts`.
- `CollapsibleContentProps` (type) from `@virtari-packages/native-collapsible`; source: `native/packages/native-collapsible/src/index.ts`.
- `CollapsibleProps` (type) from `@virtari-packages/native-collapsible`; source: `native/packages/native-collapsible/src/index.ts`.
- `CollapsibleTriggerProps` (type) from `@virtari-packages/native-collapsible`; source: `native/packages/native-collapsible/src/index.ts`.

## Source type declarations

Source: `native/packages/native-collapsible/src/Collapsible.tsx`

```tsx
export interface CollapsibleProps extends Omit<ViewProps, "ref"> {
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  disabled?: boolean;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-collapsible/src/Collapsible.tsx`

```tsx
export function Collapsible({ open: given, defaultOpen = false, onOpenChange, disabled = false, ...props }: CollapsibleProps);
```

Source: `native/packages/native-collapsible/src/Collapsible.tsx`

```tsx
export type CollapsibleTriggerProps = PressableProps;
```

Source: `native/packages/native-collapsible/src/Collapsible.tsx`

```tsx
export function CollapsibleTrigger({ onPress, disabled, children, ...props }: CollapsibleTriggerProps);
```

Source: `native/packages/native-collapsible/src/Collapsible.tsx`

```tsx
export interface CollapsibleContentProps {
  /** Keeps closed content mounted, so its state survives. */
  forceMount?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}
```

Source: `native/packages/native-collapsible/src/Collapsible.tsx`

```tsx
export function CollapsibleContent({ forceMount, style, children }: CollapsibleContentProps);
```

## Source files

- `native/packages/native-collapsible/src/Collapsible.tsx`
- `native/packages/native-collapsible/src/index.ts`
- `native/packages/native-collapsible/package.json`
