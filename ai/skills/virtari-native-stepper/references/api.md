# @virtari-packages/native-stepper API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Stepper` (export) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperStep` (export) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperIndicator` (export) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperProps` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperStepProps` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperIndicatorProps` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `travelDelays` (export) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperAnimation` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperLine` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperOrientation` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperSize` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperStepStatus` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperTone` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperVariant` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperContext` (export) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `useStepperContext` (export) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.
- `StepperContextValue` (type) from `@virtari-packages/native-stepper`; source: `native/packages/native-stepper/src/index.ts`.

## Source type declarations

Source: `native/packages/native-stepper/src/context.ts`

```tsx
export interface StepperContextValue {
  activeStep: number;
  /** The step that was active before this one; the same one until it changes. */
  fromStep: number;
  totalSteps: number;
  orientation: StepperOrientation;
  size: StepperSize;
  variant: StepperVariant;
  tone: StepperTone;
  animation: StepperAnimation;
  line: StepperLine;
  statusLabels: Record<StepperStepStatus, string>;
}
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export type StepperSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export type StepperOrientation = "horizontal" | "vertical";
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export type StepperStepStatus = "complete" | "active" | "pending" | "error";
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export type StepperVariant = "default" | "soft" | "outlined" | "minimal" | "cards";
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export type StepperTone = "neutral" | Intent;
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export type StepperAnimation = "none" | "fade" | "slide" | "scale";
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export type StepperLine = "solid" | "dashed";
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export function travelDelays(index: number, from: number, to: number): { line: number; step: number } | null;
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export interface IndicatorPaint { fill: string; ink: string; border: string; ring: string | null; shadow: string | null }
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export function indicatorPaint(theme: Theme, variant: StepperVariant, name: StepperTone, status: StepperStepStatus): IndicatorPaint;
```

Source: `native/packages/native-stepper/src/Stepper.tokens.ts`

```tsx
export function stepperPaint(theme: Theme, variant: StepperVariant, name: StepperTone);
```

Source: `native/packages/native-stepper/src/Stepper.tsx`

```tsx
export interface StepperProps extends Omit<ViewProps, "ref" | "role" | "children"> {
  /** Index of the current step, from 0. Pass the number of steps when all are done. */
  activeStep: number;
  orientation?: StepperOrientation;
  /** A horizontal stepper narrower than this many points lays out vertically. About 80 per step keeps labels readable. */
  collapseAt?: number;
  size?: StepperSize;
  variant?: StepperVariant;
  tone?: StepperTone;
  /** How the steps arrive when the stepper first appears. */
  animation?: StepperAnimation;
  line?: StepperLine;
  /** Spoken after each step's label, in the app's language. */
  statusLabels?: Partial<Record<StepperStepStatus, string>>;
  children: ReactNode;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-stepper/src/Stepper.tsx`

```tsx
export function Stepper({
  activeStep, orientation: wanted = "horizontal", collapseAt, size = "md", variant = "default", tone = "primary", animation = "slide", line = "solid",
  statusLabels, accessibilityLabel = "Progress steps", style, onLayout, children, ref, ...props
}: StepperProps);
```

Source: `native/packages/native-stepper/src/Stepper.tsx`

```tsx
export interface StepperStepProps extends Omit<ViewProps, "ref" | "role"> {
  /** Set by `Stepper`. */
  index?: number;
  label: string;
  description?: string;
  /** Replaces the number, check or cross. */
  indicator?: ReactNode;
  /** Overrides the status worked out from `activeStep`. Use it for `error`. */
  status?: StepperStepStatus;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-stepper/src/Stepper.tsx`

```tsx
export function StepperStep({ index = 0, label, description, indicator, status: ownStatus, style, children, ref, ...props }: StepperStepProps);
```

Source: `native/packages/native-stepper/src/Stepper.tsx`

```tsx
export interface StepperIndicatorProps extends Omit<ViewProps, "ref"> {
  index?: number;
  status?: StepperStepStatus;
  ref?: Ref<ViewRef>;
}
```

Source: `native/packages/native-stepper/src/Stepper.tsx`

```tsx
export function StepperIndicator({ index = 0, status = "pending", style, children, ref, ...props }: StepperIndicatorProps);
```

## Source files

- `native/packages/native-stepper/src/context.ts`
- `native/packages/native-stepper/src/index.ts`
- `native/packages/native-stepper/src/Stepper.tokens.ts`
- `native/packages/native-stepper/src/Stepper.tsx`
- `native/packages/native-stepper/package.json`
