# @virtari-packages/react-color-ring API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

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
  },
  "./styles": "./dist/ColorRing.css"
}
```

Use CSS entry points only if they appear in this map. Foundation CSS packages export their stylesheet at the package root. Primitive imports use subpaths.

## Public symbols

- `ColorRing` (export) from `@virtari-packages/react-color-ring`; source: `packages/react-color-ring/src/index.ts`.
- `ColorRingProps` (type) from `@virtari-packages/react-color-ring`; source: `packages/react-color-ring/src/index.ts`.
- `ColorRingSize` (type) from `@virtari-packages/react-color-ring`; source: `packages/react-color-ring/src/index.ts`.
- `hueColor` (export) from `@virtari-packages/react-color-ring`; source: `packages/react-color-ring/src/index.ts`.

## Source type declarations

Source: `packages/react-color-ring/src/color.ts`

```tsx
export function hueColor(hue: number): string;
```

Source: `packages/react-color-ring/src/ColorRing.tsx`

```tsx
export type ColorRingSize = "sm" | "md" | "lg" | "full";
```

Source: `packages/react-color-ring/src/ColorRing.tsx`

```tsx
export interface ColorRingProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "defaultValue" | "onChange"> {
  /** The hue in whole degrees, 0 to 359. */
  value?: number;
  defaultValue?: number;
  /** Runs for every whole degree while it is turned. */
  onValueChange?: (hue: number) => void;
  /** Runs once a hue is chosen: on release, on a key, at a mark. Save here. */
  onValueCommit?: (hue: number) => void;
  /** Runs on every frame while the bead moves, with the exact hue it shows. For painting, not for state. */
  onTurn?: (hue: number) => void;
  /** Runs when the bead has come to rest. */
  onTurnEnd?: (hue: number) => void;
  /** 192, 256 or 340 px wide, or as wide as its parent. It never grows wider than its parent. */
  size?: ColorRingSize;
  /** Names the ring, and is written under the degree. Without it pass `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  /** Hues worth stopping at. Each is a dot on the ring, and a bead let go near one rests on it. */
  marks?: readonly number[];
  /** Writes the degree, in the middle and for screen readers. */
  formatValue?: (hue: number) => string;
  /** Takes the place of the degree and the label. A function gets the hue as it turns. */
  children?: ReactNode | ((hue: number) => ReactNode);
  disabled?: boolean;
  /** Sends the hue with a form. */
  name?: string;
  form?: string;
  /** The hidden range input, which holds the focus. */
  inputRef?: Ref<HTMLInputElement>;
  ref?: Ref<HTMLDivElement>;
}
```

Source: `packages/react-color-ring/src/ColorRing.tsx`

```tsx
export function ColorRing({
  value, defaultValue = 0, onValueChange, onValueCommit, onTurn, onTurnEnd, size = "md", label, marks, formatValue = degrees, children,
  disabled = false, name, form, inputRef, className, style, ref,
  "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, ...props
}: ColorRingProps);
```

Source: `packages/react-color-ring/src/drop.ts`

```tsx
export function dropShape(size: number): string;
```

Source: `packages/react-color-ring/src/turn.ts`

```tsx
export interface TurnPlace {
  /** Where the bead is, and the drop that trails it. Counted on past 360. */
  lead: number;
  late: number;
}
```

## Source files

- `packages/react-color-ring/src/color.ts`
- `packages/react-color-ring/src/ColorRing.css`
- `packages/react-color-ring/src/ColorRing.tsx`
- `packages/react-color-ring/src/drop.ts`
- `packages/react-color-ring/src/index.ts`
- `packages/react-color-ring/src/turn.ts`
- `packages/react-color-ring/package.json`
