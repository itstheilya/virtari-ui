# @virtari-packages/utils API snapshot

Version: 0.4.0. Export entry points (exact package.json map):

```json
{
  ".": {
    "import": {
      "types": "./dist/index.d.ts",
      "default": "./dist/index.js"
    },
    "require": {
      "types": "./dist/index.d.cts",
      "default": "./dist/index.cjs"
    }
  }
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `cn` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `controlText` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `bidiText` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `getKeyboardPlatform` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useKeyboardPlatform` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `formatCombo` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `ariaKeyShortcuts` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `shortcutLabel` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `KeyboardPlatform` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useComposedRefs` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useFormReset` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useDirection` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `Direction` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useHotkey` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `parseCombo` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `matchesCombo` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `ParsedCombo` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `UseHotkeyOptions` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `SPRINGS` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `stepSpring` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `rubberBand` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `animateFrames` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `prefersReducedMotion` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `Spring` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `SpringConfig` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `readDuration` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `setMotion` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `watchMotion` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useReducedMotion` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useLiquidPress` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `LiquidPressOptions` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `bindLiquidMotion` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `liquidSettle` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `LIQUID_MOTION` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `LiquidMotion` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `LiquidMotionOptions` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `LiquidSwap` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useLiquidEnter` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `LIQUID_SWAP` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `LiquidSwapProps` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `createTravel` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `Travel` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `TravelBox` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `TravelFrame` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `dragSelection` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `DragSelectionOptions` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `bindListMotion` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `ListMotionOptions` (type) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useFailedCheckShake` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.
- `useTravelingHighlight` (export) from `@virtari-packages/utils`; source: `packages/utils/src/index.ts`.

## Source type declarations

Source: `packages/utils/src/bidiText.ts`

```tsx
export function bidiText(children: ReactNode, className?: string, dir = "auto"): ReactNode;
```

Source: `packages/utils/src/cn.ts`

```tsx
export function cn(...classes: (string | undefined | null | false)[]): string;
```

Source: `packages/utils/src/controlText.ts`

```tsx
export function controlText(children: ReactNode, className = "vds-control-text", dir = "auto"): ReactNode;
```

Source: `packages/utils/src/dragSelection.ts`

```tsx
export interface DragSelectionOptions {
  /** Every item, disabled ones included, in order. */
  items: () => HTMLElement[];
  selected: () => HTMLElement | null;
  /** Where the selection rests on an item. */
  boxOf: (item: HTMLElement) => TravelBox;
  vertical: () => boolean;
  /** Put the selection back on the selected item. */
  settle: () => void;
  /** Choose an item. Focuses and clicks it by default. */
  choose?: (item: HTMLElement) => void;
  /** How far it can be pulled past the first and last item (px). */
  give: number;
}
```

Source: `packages/utils/src/dragSelection.ts`

```tsx
export function dragSelection(host: HTMLElement, travel: Travel, options: DragSelectionOptions): () => void;
```

Source: `packages/utils/src/keyboard.ts`

```tsx
export function formatCombo(combo: string, platform: KeyboardPlatform = getKeyboardPlatform()): string[];
```

Source: `packages/utils/src/keyboard.ts`

```tsx
export function ariaKeyShortcuts(combo: string, platform: KeyboardPlatform = getKeyboardPlatform()): string;
```

Source: `packages/utils/src/keyboard.ts`

```tsx
export function shortcutLabel(combo: string, platform: KeyboardPlatform = getKeyboardPlatform()): string;
```

Source: `packages/utils/src/keyboardPlatform.ts`

```tsx
export type KeyboardPlatform = "mac" | "other";
```

Source: `packages/utils/src/keyboardPlatform.ts`

```tsx
export function getKeyboardPlatform(): KeyboardPlatform;
```

Source: `packages/utils/src/keyboardPlatform.ts`

```tsx
export function useKeyboardPlatform(): KeyboardPlatform;
```

Source: `packages/utils/src/liquidMotion.ts`

```tsx
export interface LiquidMotionOptions {
  /** Let a held mouse or pen pull the control a few pixels, then swing back. Default true. */
  pull?: boolean;
  /**
   * Move the control's body on springs: it swells under a fine pointer, goes
   * down under a press, stretches along a pull and swings back. The amounts
   * come from `--vds-press-scale` and `--vds-hover-scale` on the control.
   * Off, only the press light and the pull are driven. Default false.
   */
  body?: boolean;
  /** The children that keep their shape while the body swells or stretches around them. */
  content?: string;
  /** A press that starts inside a part matching this belongs to that part, not to the control. */
  ignore?: string;
  /**
   * When the control's own size changes (its label became another), the body
   * flows from the old size to the new one instead of jumping. Needs `body`.
   * Default false.
   */
  fit?: boolean;
}
```

Source: `packages/utils/src/liquidMotion.ts`

```tsx
export interface LiquidMotion {
  /** Swell once and let go, for something that has just succeeded or settled. */
  pulse(): void;
  destroy(): void;
}
```

Source: `packages/utils/src/liquidMotion.ts`

```tsx
export function bindLiquidMotion(el: HTMLElement, { pull = true, body = false, content, ignore, fit = false }: LiquidMotionOptions = {}): LiquidMotion;
```

Source: `packages/utils/src/liquidMotion.ts`

```tsx
export function liquidSettle(el: HTMLElement | null, from = 0.86);
```

Source: `packages/utils/src/liquidSwap.ts`

```tsx
export interface LiquidSwapProps {
  /** Plain text. When it changes, the new text comes in letter by letter. */
  children: string;
}
```

Source: `packages/utils/src/liquidSwap.ts`

```tsx
export function LiquidSwap({ children: text }: LiquidSwapProps): ReactNode;
```

Source: `packages/utils/src/liquidSwap.ts`

```tsx
export function useLiquidEnter(ref: RefObject<HTMLElement | null>, look: ReactNode);
```

Source: `packages/utils/src/listMotion.ts`

```tsx
export interface ListMotionOptions {
  /** The rows that may move, in order. */
  items: () => HTMLElement[];
  /** Holds the rows, and grows or shrinks with them. */
  container: HTMLElement;
  /** Puts a copy of a removed row back where it stood, out of the layout and lying on the container. */
  ghost: (item: HTMLElement, box: { top: number; width: number }) => HTMLElement;
}
```

Source: `packages/utils/src/listMotion.ts`

```tsx
export function bindListMotion(list: HTMLElement, { items, container, ghost }: ListMotionOptions): () => void;
```

Source: `packages/utils/src/motion.ts`

```tsx
export function prefersReducedMotion(el?: Element | null): boolean;
```

Source: `packages/utils/src/motion.ts`

```tsx
export function setMotion(motion: "none" | "full" | null, el?: Element | null): void;
```

Source: `packages/utils/src/motion.ts`

```tsx
export function watchMotion(listener: () => void): () => void;
```

Source: `packages/utils/src/motion.ts`

```tsx
export function useReducedMotion(target?: { readonly current: Element | null } | Element | null): boolean;
```

Source: `packages/utils/src/motion.ts`

```tsx
export function readDuration(style: CSSStyleDeclaration, name: string, fallback: number): number;
```

Source: `packages/utils/src/spring.ts`

```tsx
export type Spring = { x: number; v: number };
```

Source: `packages/utils/src/spring.ts`

```tsx
export type SpringConfig = { omega: number; zeta: number };
```

Source: `packages/utils/src/spring.ts`

```tsx
export function stepSpring(s: Spring, target: number, { omega, zeta }: SpringConfig, dt: number): boolean;
```

Source: `packages/utils/src/spring.ts`

```tsx
export function rubberBand(offset: number, limit: number, resistance = 0.55): number;
```

Source: `packages/utils/src/spring.ts`

```tsx
export function animateFrames(step: (dt: number) => boolean): () => void;
```

Source: `packages/utils/src/travel.ts`

```tsx
export type TravelBox = { x: number; y: number; w: number; h: number };
```

Source: `packages/utils/src/travel.ts`

```tsx
export type TravelFrame = {
  box: TravelBox;
  dx: number;
  dy: number;
  sx: number;
  sy: number;
  /** False on the last frame, when it has come to rest. */
  moving: boolean;
};
```

Source: `packages/utils/src/travel.ts`

```tsx
export interface Travel {
  /** Rest on `box`. It is simply there when `animate` is false or nothing was shown before. */
  to(box: TravelBox, animate: boolean): void;
  /** Follow a held pointer: `box` gives the size, `at` the centre along the row (or column). */
  follow(box: TravelBox, at: number, vertical: boolean): void;
  /** Pressed, it rises by a few px. */
  lift(on: boolean): void;
  /** Its centre, where it is drawn now. */
  centre(): { x: number; y: number };
  hide(): void;
  stop(): void;
}
```

Source: `packages/utils/src/travel.ts`

```tsx
export function createTravel(draw: (frame: TravelFrame) => void, liftBy: number | (() => number) = 0, within?: Element | null): Travel;
```

Source: `packages/utils/src/useComposedRefs.ts`

```tsx
export function useComposedRefs<T>(...refs: Array<Ref<T> | undefined>): RefCallback<T>;
```

Source: `packages/utils/src/useDirection.ts`

```tsx
export type Direction = "ltr" | "rtl";
```

Source: `packages/utils/src/useDirection.ts`

```tsx
export function useDirection(ref?: RefObject<Element | null>): Direction;
```

Source: `packages/utils/src/useFailedCheckShake.ts`

```tsx
export function useFailedCheckShake(ref: RefObject<HTMLElement | null>, host?: string);
```

Source: `packages/utils/src/useFormReset.ts`

```tsx
export function useFormReset(
  ref: RefObject<HTMLElement | null>,
  onReset: () => void,
  formId?: string,
);
```

Source: `packages/utils/src/useHotkey.ts`

```tsx
export interface ParsedCombo {
  key: string;
  ctrl: boolean;
  meta: boolean;
  shift: boolean;
  alt: boolean;
  /** `mod` = meta on macOS, ctrl elsewhere. Resolved at match time. */
  mod: boolean;
}
```

Source: `packages/utils/src/useHotkey.ts`

```tsx
export function parseCombo(combo: string): ParsedCombo;
```

Source: `packages/utils/src/useHotkey.ts`

```tsx
export function matchesCombo(e: KeyboardEvent, combo: ParsedCombo, platform: KeyboardPlatform = getKeyboardPlatform()): boolean;
```

Source: `packages/utils/src/useHotkey.ts`

```tsx
export interface UseHotkeyOptions {
  enabled?: boolean;
  target?: HTMLElement | Document | null;
  preventDefault?: boolean;
  /** If false (default), hotkey is ignored when focus is in an editable field. */
  allowInInputs?: boolean;
  /** Permit repeated keydown events when a key is held. Defaults to false. */
  allowRepeat?: boolean;
  deps?: unknown[];
}
```

Source: `packages/utils/src/useHotkey.ts`

```tsx
export function useHotkey(
  combo: string | string[],
  handler: (e: KeyboardEvent) => void,
  opts: UseHotkeyOptions = {},
): void;
```

Source: `packages/utils/src/useLiquidPress.ts`

```tsx
export interface LiquidPressOptions extends LiquidMotionOptions {
  disabled?: boolean;
  /** When this value changes, the control swells once and lets go. Needs `body`. */
  pulse?: unknown;
}
```

Source: `packages/utils/src/useLiquidPress.ts`

```tsx
export function useLiquidPress(
  ref: RefObject<HTMLElement | null>,
  { pull = true, body = false, content, ignore, fit = false, disabled = false, pulse }: LiquidPressOptions = {},
);
```

Source: `packages/utils/src/useTravelingHighlight.ts`

```tsx
export function useTravelingHighlight(selector: string, colorProperty: string);
```

## Source files

- `packages/utils/src/bidiText.ts`
- `packages/utils/src/cn.ts`
- `packages/utils/src/controlText.ts`
- `packages/utils/src/dragSelection.ts`
- `packages/utils/src/index.ts`
- `packages/utils/src/keyboard.ts`
- `packages/utils/src/keyboardPlatform.ts`
- `packages/utils/src/liquidMotion.ts`
- `packages/utils/src/liquidSwap.ts`
- `packages/utils/src/listMotion.ts`
- `packages/utils/src/motion.ts`
- `packages/utils/src/spring.ts`
- `packages/utils/src/travel.ts`
- `packages/utils/src/useComposedRefs.ts`
- `packages/utils/src/useDirection.ts`
- `packages/utils/src/useFailedCheckShake.ts`
- `packages/utils/src/useFormReset.ts`
- `packages/utils/src/useHotkey.ts`
- `packages/utils/src/useLiquidPress.ts`
- `packages/utils/src/useTravelingHighlight.ts`
- `packages/utils/package.json`
