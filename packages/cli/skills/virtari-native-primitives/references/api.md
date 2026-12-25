# @virtari-packages/native-primitives API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Slot` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `Pressable` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PRESS_SCALE` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PressableProps` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PressScale` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PressState` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `usePresence` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `Presence` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PresenceOptions` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `Overlay` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useDismissKey` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `OverlayProps` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useAnchor` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `Anchor` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `AnchorAlign` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `AnchorBox` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `AnchorOptions` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `AnchorSide` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `Collapse` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `CollapseProps` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useTravel` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `Travel` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `TravelBox` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `TravelOptions` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `FieldFrame` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `fieldFrameStyle` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `FieldFrameProps` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `FieldFrameState` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `FieldStatus` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `SpinnerRing` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useWindowClass` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `WindowClass` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `WindowWidthClass` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useKeyboard` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useKeyboardInset` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `KeyboardPlace` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `Sheet` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useSheetMode` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useSheetScroll` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `SheetProps` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `SheetScroll` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `sheetMetrics` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `SheetMode` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `SheetPresentation` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.

## Source type declarations

Source: `native/packages/native-primitives/src/Collapse.tsx`

```tsx
export interface CollapseProps {
  open: boolean;
  spring?: SpringName;
  /** Keep closed content mounted, so its state survives. */
  forceMount?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  nativeID?: string;
}
```

Source: `native/packages/native-primitives/src/Collapse.tsx`

```tsx
export function Collapse({ open, spring = "settle", forceMount = false, style, children, nativeID }: CollapseProps);
```

Source: `native/packages/native-primitives/src/FieldFrame.tsx`

```tsx
export type FieldStatus = "success" | "warning" | "error";
```

Source: `native/packages/native-primitives/src/FieldFrame.tsx`

```tsx
export interface FieldFrameState {
  focused?: boolean;
  hovered?: boolean;
  disabled?: boolean;
  readOnly?: boolean;
  status?: FieldStatus;
  radius?: number;
}
```

Source: `native/packages/native-primitives/src/FieldFrame.tsx`

```tsx
export function fieldFrameStyle(theme: Theme, { focused, hovered, disabled, readOnly, status, radius = theme.radius.input }: FieldFrameState): ViewStyle;
```

Source: `native/packages/native-primitives/src/FieldFrame.tsx`

```tsx
export interface FieldFrameProps extends Omit<ViewProps, "ref">, FieldFrameState {
  size?: ControlSize;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-primitives/src/FieldFrame.tsx`

```tsx
export function FieldFrame({ size = "md", focused, hovered, disabled, readOnly, status, radius, style, children, ref, ...props }: FieldFrameProps);
```

Source: `native/packages/native-primitives/src/Overlay.tsx`

```tsx
export function useDismissKey(active: boolean, onDismiss: () => void);
```

Source: `native/packages/native-primitives/src/Overlay.tsx`

```tsx
export interface OverlayProps {
  /** Whether it is open. Render it for as long as `usePresence` says mounted. */
  open: boolean;
  onDismiss: () => void;
  /** Covers the page and holds screen-reader and keyboard focus. */
  modal?: boolean;
  /** A tap outside dismisses. Default true. */
  dismissOnPressOutside?: boolean;
  /** Back button or Escape dismisses. Default true. */
  dismissOnBack?: boolean;
  /** Fade for the dimmed backdrop. Leave out for menus and popovers, which do not dim. */
  scrim?: SharedValue<number>;
  /** From `theme.layer`. */
  layer: number;
  /** Focus returns here on close. */
  triggerRef?: { current: ViewRef | null };
  /** Moves focus into the content on open. Default is `modal`. */
  autoFocus?: boolean;
  /** Places the content inside the full-screen container. */
  style?: StyleProp<ViewStyle>;
  children: ReactNode;
}
```

Source: `native/packages/native-primitives/src/Overlay.tsx`

```tsx
export function Overlay({ open, onDismiss, modal = false, dismissOnPressOutside = true, dismissOnBack = true, scrim, layer, triggerRef, autoFocus = modal, style, children }: OverlayProps);
```

Source: `native/packages/native-primitives/src/Pressable.tsx`

```tsx
export type PressScale = keyof typeof PRESS_SCALE;
```

Source: `native/packages/native-primitives/src/Pressable.tsx`

```tsx
export interface PressState {
  pressed: boolean;
  hovered: boolean;
  focusVisible: boolean;
}
```

Source: `native/packages/native-primitives/src/Pressable.tsx`

```tsx
export interface PressableProps extends Omit<RNPressableProps, "style" | "children" | "ref"> {
  /** Spring under the finger. `none` for rows and links. */
  scale?: PressScale;
  /** A soft light where the finger landed, in this color or the label color. */
  light?: boolean | string;
  /** Corner radius, needed to clip the light and shape the focus ring. */
  radius?: number;
  /** Focus ring color. Pass `false` when the component draws its own. */
  ring?: string | false;
  /** Pulls the ring inside the edge, for items in a clipped or tight list. */
  ringInset?: boolean;
  asChild?: boolean;
  style?: StyleProp<ViewStyle> | ((state: PressState) => StyleProp<ViewStyle>);
  children?: ReactNode | ((state: PressState) => ReactNode);
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-primitives/src/Pressable.tsx`

```tsx
export function Pressable({
  scale = "none", light = false, radius = 0, ring, ringInset = false, asChild, disabled, hitSlop, style, children,
  onPressIn, onPressOut, onHoverIn, onHoverOut, onFocus, onBlur, onLayout, onKeyDown, accessibilityState, ref, ...props
}: PressableProps);
```

Source: `native/packages/native-primitives/src/Sheet.tokens.ts`

```tsx
export type SheetMode = "sheet" | "popover" | "panel";
```

Source: `native/packages/native-primitives/src/Sheet.tokens.ts`

```tsx
export type SheetPresentation = "auto" | "sheet";
```

Source: `native/packages/native-primitives/src/Sheet.tsx`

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

Source: `native/packages/native-primitives/src/Sheet.tsx`

```tsx
export interface SheetProps {
  open: boolean;
  /** Back, Escape, a tap outside, the close button and a pull down all call this. */
  onDismiss: () => void;
  title?: ReactNode;
  description?: ReactNode;
  /** Leaves out the title row. The sheet still needs `accessibilityLabel`. */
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

Source: `native/packages/native-primitives/src/Sheet.tsx`

```tsx
export function Sheet({
  open, onDismiss, title, description, hideTitle = false, accessibilityLabel, closeLabel = "Close", doneLabel, tall = false, triggerRef,
  footer, scroll: scrolls = false, contentStyle, width: ownWidth, presentation = "auto", layer, children,
}: SheetProps);
```

Source: `native/packages/native-primitives/src/Slot.tsx`

```tsx
export function Slot({ children, ...props }: Props & { children?: ReactNode });
```

Source: `native/packages/native-primitives/src/SpinnerRing.tsx`

```tsx
export function SpinnerRing({ size, color, strokeWidth = 2, track }: { size: number; color: string; strokeWidth?: number; track?: string });
```

Source: `native/packages/native-primitives/src/useAnchor.ts`

```tsx
export type AnchorSide = "top" | "bottom" | "start" | "end";
```

Source: `native/packages/native-primitives/src/useAnchor.ts`

```tsx
export type AnchorAlign = "start" | "center" | "end";
```

Source: `native/packages/native-primitives/src/useAnchor.ts`

```tsx
export interface AnchorBox { x: number; y: number; width: number; height: number }
```

Source: `native/packages/native-primitives/src/useAnchor.ts`

```tsx
export interface AnchorOptions {
  open: boolean;
  side?: AnchorSide;
  align?: AnchorAlign;
  /** Space between trigger and content. Default 6. */
  sideOffset?: number;
  alignOffset?: number;
  /** Space kept to the screen edge. Default 12. */
  collisionPadding?: number;
  /** Content is at least as wide as the trigger. */
  matchWidth?: boolean;
  /** Anchor to this box, in window coordinates, instead of the trigger. For context menus. */
  point?: AnchorBox | null;
}
```

Source: `native/packages/native-primitives/src/useAnchor.ts`

```tsx
export interface Anchor {
  /** Attach to the trigger. */
  triggerRef: { current: ViewRef | null };
  /** Attach to the content box, which must be absolutely positioned. */
  onContentLayout: (event: LayoutChangeEvent) => void;
  /** Position, size limits and `transformOrigin` at the trigger. Invisible until measured. */
  style: ViewStyle;
  /** True once placed. Pass it to `usePresence({ ready })`. */
  ready: boolean;
  /** Where it ended up after flipping. */
  side: AnchorSide;
  /** Offset of the trigger's centre along the content edge, for an arrow. */
  arrow: number;
  /** Call when the trigger may have moved. */
  update: () => void;
  /** Most room there is above or below the trigger, whichever side it ends up on. 0 until measured. */
  room: number;
}
```

Source: `native/packages/native-primitives/src/useAnchor.ts`

```tsx
export function useAnchor({ open, side = "bottom", align = "start", sideOffset = 6, alignOffset = 0, collisionPadding = 12, matchWidth = false, point }: AnchorOptions): Anchor;
```

Source: `native/packages/native-primitives/src/useKeyboard.ts`

```tsx
export interface KeyboardPlace {
  /** Where the keyboard starts, from the top of the window. */
  top: number;
  /** Milliseconds it takes to get there. 0 when it is already there. */
  duration: number;
}
```

Source: `native/packages/native-primitives/src/useKeyboard.ts`

```tsx
export function useKeyboard(active = true): KeyboardPlace | null;
```

Source: `native/packages/native-primitives/src/useKeyboard.ts`

```tsx
export function useKeyboardInset(active = true): { inset: number; duration: number };
```

Source: `native/packages/native-primitives/src/usePresence.ts`

```tsx
export interface PresenceOptions {
  /** Spring that brings it in. Default `slide`. */
  spring?: SpringName;
  /** Milliseconds to leave. Exits are shorter than entrances and never bounce. Default 150. */
  exit?: number;
  /** Hold the entrance until this is true, for content that has to be measured first. */
  ready?: boolean;
}
```

Source: `native/packages/native-primitives/src/usePresence.ts`

```tsx
export interface Presence {
  /** Keep rendering while true: it stays until the exit has finished. */
  mounted: boolean;
  /** 0 closed, 1 open, a little over 1 while the spring lands. For movement. */
  progress: SharedValue<number>;
  /** 0 to 1 without overshoot. For opacity. */
  opacity: SharedValue<number>;
}
```

Source: `native/packages/native-primitives/src/usePresence.ts`

```tsx
export function usePresence(open: boolean, { spring = "slide", exit = 150, ready = true }: PresenceOptions = {}): Presence;
```

Source: `native/packages/native-primitives/src/useTravel.ts`

```tsx
export interface TravelBox { x: number; y: number; w: number; h: number }
```

Source: `native/packages/native-primitives/src/useTravel.ts`

```tsx
export interface TravelOptions {
  /** The selected value, or null when nothing is. */
  value: string | null;
  onSelect: (value: string) => void;
  orientation?: "horizontal" | "vertical";
  /** Pick the indicator up and drag it. Default true. */
  draggable?: boolean;
  /** Where the indicator rests on an item, for an underline or an inset pill. Must be a worklet-free pure function. */
  boxOf?: (item: TravelBox) => TravelBox;
  /** Points it grows while held. Default 4. */
  lift?: number;
  /** Points it can be pulled past the ends. Default 12. */
  give?: number;
  /**
   * The track sits in a scroll view that scrolls along it. On web the track then leaves panning to the browser,
   * and the selected item must carry `touchAction: "pan-y"` (or `"pan-x"` when vertical) itself to be draggable.
   */
  scrolls?: boolean;
}
```

Source: `native/packages/native-primitives/src/useTravel.ts`

```tsx
export interface Travel {
  /** Give every item this as `onLayout`. Items must be direct children of the track. */
  onItemLayout: (value: string, disabled?: boolean) => (event: LayoutChangeEvent) => void;
  /** Give every item this as `onPress`. Browsers also report a press when a drag that began on the item ends, and this drops it. */
  onItemPress: (value: string) => () => void;
  /** Call when an item unmounts. */
  removeItem: (value: string) => void;
  /** Wrap the track in `<GestureDetector gesture={travel.gesture} touchAction={vertical ? "pan-x" : "pan-y"}>`. */
  gesture: ReturnType<typeof usePanGesture>;
  /**
   * For an `Animated.View` inside a `StyleSheet.absoluteFill` parent with `direction: "ltr"`,
   * because item boxes are measured from the physical left.
   */
  indicatorStyle: ViewStyle;
  /** Value under the finger while dragging, otherwise the selected one. For labels that change with it. */
  active: SharedValue<string | null>;
  dragging: SharedValue<boolean>;
}
```

Source: `native/packages/native-primitives/src/useTravel.ts`

```tsx
export function useTravel({ value, onSelect, orientation = "horizontal", draggable = true, boxOf = identity, lift = 4, give = 12, scrolls = false }: TravelOptions): Travel;
```

Source: `native/packages/native-primitives/src/useWindowClass.ts`

```tsx
export type WindowWidthClass = "compact" | "medium" | "expanded";
```

Source: `native/packages/native-primitives/src/useWindowClass.ts`

```tsx
export interface WindowClass {
  width: number;
  height: number;
  size: WindowWidthClass;
  /** Too low for stacked bars and tall panels: a phone on its side, or a short split window. */
  short: boolean;
  /** The size of the reader's text, 1 for the system default. */
  fontScale: number;
}
```

Source: `native/packages/native-primitives/src/useWindowClass.ts`

```tsx
export function useWindowClass(): WindowClass;
```

## Source files

- `native/packages/native-primitives/src/Collapse.tsx`
- `native/packages/native-primitives/src/FieldFrame.tsx`
- `native/packages/native-primitives/src/index.ts`
- `native/packages/native-primitives/src/Overlay.tsx`
- `native/packages/native-primitives/src/Pressable.tsx`
- `native/packages/native-primitives/src/Sheet.tokens.ts`
- `native/packages/native-primitives/src/Sheet.tsx`
- `native/packages/native-primitives/src/Slot.tsx`
- `native/packages/native-primitives/src/SpinnerRing.tsx`
- `native/packages/native-primitives/src/useAnchor.ts`
- `native/packages/native-primitives/src/useKeyboard.ts`
- `native/packages/native-primitives/src/usePresence.ts`
- `native/packages/native-primitives/src/useTravel.ts`
- `native/packages/native-primitives/src/useWindowClass.ts`
- `native/packages/native-primitives/package.json`
