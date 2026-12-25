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
- `usePressMotion` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `LIQUID_PRESS` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PressMotion` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PressMotionOptions` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PressContent` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PRESS_LIGHT` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PRESS_SWAP` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `PressContentProps` (type) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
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
- `FieldFrame` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `fieldFrameStyle` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `useFieldGlass` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
- `FIELD_GLASS_OUTLINE` (export) from `@virtari-packages/native-primitives`; source: `native/packages/native-primitives/src/index.ts`.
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
  /** The field lies on `ControlGlass`: its fill is the glass, and an invalid or focused one takes an outline inside its edge. Ask `useFieldGlass`. */
  glass?: boolean;
}
```

Source: `native/packages/native-primitives/src/FieldFrame.tsx`

```tsx
export function fieldFrameStyle(theme: Theme, { focused, hovered, disabled, readOnly, status, radius = theme.radius.input, glass = false }: FieldFrameState): ViewStyle;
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
  /** A soft light where the finger landed, in this color or the label color. It spreads as it fades. */
  light?: boolean | string;
  /** Glass: the control swells under a press instead of giving. */
  swell?: boolean;
  /** A held finger pulls the control a few points after it, stretched like gel, and it swings back. */
  pull?: boolean;
  /** When this value changes, the control swells once and is lit at its middle: something has succeeded. */
  pulse?: unknown;
  /** Another body that moves in place of this control: the bar of an attached group. From `usePressMotion`. */
  body?: PressMotion;
  /** Drawn first, beneath the light and the content: the control's glass. */
  under?: ReactNode;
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
export function Pressable(props: PressableProps);
```

Source: `native/packages/native-primitives/src/PressLight.tsx`

```tsx
export interface PressLightValues {
  glow: SharedValue<number>;
  spread: SharedValue<number>;
  /** Where the light is, from the control's middle. */
  spot: SharedValue<{ x: number; y: number }>;
  show(x: number, y: number): void;
  hide(wait?: number): void;
}
```

Source: `native/packages/native-primitives/src/PressLight.tsx`

```tsx
export function usePressLight(reduced: boolean): PressLightValues;
```

Source: `native/packages/native-primitives/src/PressLight.tsx`

```tsx
export interface PressLightProps {
  light: PressLightValues;
  color: string;
  radius: number;
  /** The control's width, which the light is as wide as. */
  width: number;
}
```

Source: `native/packages/native-primitives/src/PressLight.tsx`

```tsx
export function PressLight({ light, color, radius, width }: PressLightProps);
```

Source: `native/packages/native-primitives/src/PressLight.tsx`

```tsx
export interface PressContentProps {
  /** When this value changes, the content comes in again out of a soft fade. Nothing plays for the first one. */
  swap?: unknown;
  /** Keeps its room and shows nothing, as under a spinner. */
  hidden?: boolean;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-primitives/src/PressLight.tsx`

```tsx
export function PressContent({ swap, hidden = false, style, children, ref }: PressContentProps);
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

Source: `native/packages/native-primitives/src/usePressMotion.ts`

```tsx
export interface PressMotionOptions {
  /** What the body's scale goes to under a press. 1 leaves it alone. */
  to?: number;
  /** Glass: the body swells under a press instead. */
  swell?: boolean;
  /** A held finger pulls the body after it. */
  pull?: boolean;
  reduced?: boolean;
  /** The view that moves, when it is not the one that is pressed: the bar of an attached group. */
  host?: RefObject<unknown>;
}
```

Source: `native/packages/native-primitives/src/usePressMotion.ts`

```tsx
export type PressRect = { left: number; top: number; width: number; height: number };
```

Source: `native/packages/native-primitives/src/usePressMotion.ts`

```tsx
export interface PressMotion {
  /** For the view that moves. */
  readonly body: StyleProp<ViewStyle>;
  /** How much of the body's change of shape its content undoes. Read it through `PressContent`. */
  readonly shape: { size: SharedValue<number>; tx: SharedValue<number>; ty: SharedValue<number>; gx: SharedValue<number>; gy: SharedValue<number>; box: SharedValue<Box> };
  measure(width: number, height: number): void;
  /** `at` is the body's box on screen, when the caller knows it better than the event does. */
  down(event?: GestureResponderEvent, at?: PressRect | null): void;
  move(event: GestureResponderEvent): void;
  up(): void;
  /** Swell once and let go, for something that has just succeeded. */
  pulse(): void;
}
```

Source: `native/packages/native-primitives/src/usePressMotion.ts`

```tsx
export function pressPose(k: number, gx: number, gy: number, tx: number, ty: number, w: number, h: number);
```

Source: `native/packages/native-primitives/src/usePressMotion.ts`

```tsx
export function touchPoint(event: GestureResponderEvent): Point | null;
```

Source: `native/packages/native-primitives/src/usePressMotion.ts`

```tsx
export function boxOf(target: unknown): PressRect | null;
```

Source: `native/packages/native-primitives/src/usePressMotion.ts`

```tsx
export function usePressMotion({ to = 1, swell = false, pull = false, reduced = false, host }: PressMotionOptions): PressMotion;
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
- `native/packages/native-primitives/src/PressLight.tsx`
- `native/packages/native-primitives/src/Slot.tsx`
- `native/packages/native-primitives/src/SpinnerRing.tsx`
- `native/packages/native-primitives/src/useAnchor.ts`
- `native/packages/native-primitives/src/useKeyboard.ts`
- `native/packages/native-primitives/src/usePresence.ts`
- `native/packages/native-primitives/src/usePressMotion.ts`
- `native/packages/native-primitives/src/useWindowClass.ts`
- `native/packages/native-primitives/package.json`
