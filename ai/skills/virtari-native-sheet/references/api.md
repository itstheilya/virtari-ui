# @virtari-packages/native-sheet API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Sheet` (export) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.
- `useSheetMode` (export) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.
- `useSheetScroll` (export) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.
- `SheetProps` (type) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.
- `SheetScroll` (type) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.
- `sheetMetrics` (export) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.
- `SheetMode` (type) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.
- `SheetPresentation` (type) from `@virtari-packages/native-sheet`; source: `native/packages/native-sheet/src/index.ts`.

## Source type declarations

Source: `native/packages/native-sheet/src/Sheet.tokens.ts`

```tsx
export type SheetMode = "sheet" | "popover" | "panel";
```

Source: `native/packages/native-sheet/src/Sheet.tokens.ts`

```tsx
export type SheetPresentation = "auto" | "sheet";
```

Source: `native/packages/native-sheet/src/Sheet.tsx`

```tsx
export interface SheetScroll {
  onScroll: (event: NativeSyntheticEvent<NativeScrollEvent>) => void;
  scrollEventThrottle: number;
  bounces: boolean;
  overScrollMode: "never";
  keyboardShouldPersistTaps: "handled";
  keyboardDismissMode: "on-drag";
  nestedScrollEnabled: boolean;
}
```

Source: `native/packages/native-sheet/src/Sheet.tsx`

```tsx
export interface SheetProps {
  open: boolean;
  /** Back, Escape, a tap outside, the close button and a pull down all call this. */
  onDismiss: () => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Leaves out the title row. The title still names the sheet for a screen reader. */
  hideTitle?: boolean;
  accessibilityLabel?: string;
  closeLabel?: string;
  /** Words on the button that ends a multiple choice. Without it the button is a cross. */
  doneLabel?: string;
  /** Keeps one height while the content changes. For lists with search. */
  tall?: boolean;
  /** Focus returns here. In a medium or expanded window the sheet opens next to it. */
  triggerRef?: { current: ViewRef | null };
  /** Stays under the content, above the keyboard. For actions that must be reachable. They replace the close button. */
  footer?: ReactNode;
  /** Scrolls the content when it is taller than the room. Leave it out when the content brings its own list. */
  scroll?: boolean;
  /** Inside the scroll area of `scroll`. */
  contentStyle?: StyleProp<ViewStyle>;
  /** Width as a popover or a centred panel. By default 384, and as a popover the width of a wider trigger up to 512. */
  width?: number;
  /** `sheet` keeps the bottom sheet in a wide window too. Default `auto`. */
  presentation?: SheetPresentation;
  /** From `theme.layer`. Default `popover`. */
  layer?: number;
  children: ReactNode;
}
```

Source: `native/packages/native-sheet/src/Sheet.tsx`

```tsx
export function Sheet({
  open, onDismiss, title, description, hideTitle = false, accessibilityLabel, closeLabel = "Close", doneLabel, tall = false, triggerRef,
  footer, scroll: scrolls = false, contentStyle, width: ownWidth, presentation = "auto", layer, children,
}: SheetProps);
```

## Source files

- `native/packages/native-sheet/src/index.ts`
- `native/packages/native-sheet/src/Sheet.tokens.ts`
- `native/packages/native-sheet/src/Sheet.tsx`
- `native/packages/native-sheet/package.json`
