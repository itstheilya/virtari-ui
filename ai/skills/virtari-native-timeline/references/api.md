# @virtari-packages/native-timeline API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Timeline` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineBadge` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineCard` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineConnector` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineContent` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineDescription` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineIndicator` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineItem` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineMedia` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineMeta` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineOppositeContent` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineTime` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineTitle` (export) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineAlign` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineBadgeProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineCardProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineConnectorMode` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineConnectorProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineContentProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineDescriptionProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineEffect` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineIndicatorProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineItemProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineItemSide` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineLine` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineMediaProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineMetaProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineOppositeContentProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineOrientation` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineStatusLabels` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineTimeProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineTitleProps` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineDensity` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineItemStatus` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineSize` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineTone` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.
- `TimelineVariant` (type) from `@virtari-packages/native-timeline`; source: `native/packages/native-timeline/src/index.ts`.

## Source type declarations

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export type TimelineSize = "sm" | "md" | "lg";
```

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export type TimelineVariant = "default" | "compact" | "card" | "minimal";
```

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export type TimelineDensity = "compact" | "comfortable" | "spacious";
```

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export type TimelineTone = "neutral" | Intent;
```

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export type TimelineItemStatus = "complete" | "active" | "pending" | "error" | "warning";
```

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export function timelineMetrics(theme: Theme, size: TimelineSize, density: TimelineDensity, variant: TimelineVariant);
```

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export type TimelineMetrics = ReturnType<typeof timelineMetrics>;
```

Source: `native/packages/native-timeline/src/Timeline.tokens.ts`

```tsx
export function timelinePaint(theme: Theme, tone: TimelineTone, status: TimelineItemStatus);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineOrientation = "vertical" | "horizontal";
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineAlign = "start" | "center" | "alternate";
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineLine = "solid" | "dashed" | "none";
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineConnectorMode = "gap" | "touch";
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineEffect = "none" | "pulse" | "glow" | "ping" | "spotlight";
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineItemSide = "start" | "end";
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineStatusLabels = Record<TimelineItemStatus, string>;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export interface TimelineProps extends PartProps {
  /** `center` and `alternate` need the timeline itself to be 768 points wide. Narrower, they are drawn as `start`. */
  align?: TimelineAlign;
  /** Whether the line keeps a gap to the indicators or touches them. */
  connector?: TimelineConnectorMode;
  density?: TimelineDensity;
  line?: TimelineLine;
  orientation?: TimelineOrientation;
  size?: TimelineSize;
  variant?: TimelineVariant;
  /** Spoken for the `status` of an item. */
  statusLabels?: Partial<TimelineStatusLabels>;
}
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function Timeline({
  align = "start", connector = "gap", density = "comfortable", line = "solid", orientation = "vertical", size = "md", variant = "default",
  statusLabels, style, onLayout, children, ...props
}: TimelineProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export interface TimelineItemProps extends PartProps {
  /** Draws the mark in this state and speaks it. Leave it out for a plain history. */
  status?: TimelineItemStatus;
  /** Color. Follows `status` unless set. */
  tone?: TimelineTone;
  /** Draws attention to the mark for about five seconds, then rests as a ring. */
  effect?: TimelineEffect;
  /** Side of the content in a `center` or `alternate` timeline. */
  side?: TimelineItemSide;
  /** Makes the whole item one button. */
  onPress?: (event: GestureResponderEvent) => void;
}
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineItem({ status, tone, effect = "none", side, onPress, style, children, ref, ...props }: TimelineItemProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineIndicator({ style, children, ...props }: PartProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineConnector({ style, ...props }: PartProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineContent({ style, children, ...props }: PartProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineOppositeContent({ style, children, ...props }: PartProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineCard({ role: _, style, children, ...props }: PartProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineTitleProps = HeadingProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineTitle({ level = 3, align, style, ...props }: TimelineTitleProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineDescriptionProps = TextProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineDescription({ align, ...props }: TimelineDescriptionProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineTimeProps = TextProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineTime({ align, ...props }: TimelineTimeProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineMeta({ style, children, ...props }: PartProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineMedia({ style, children, ...props }: PartProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export interface TimelineBadgeProps extends PartProps {
  /** Follows the item unless set. */
  tone?: TimelineTone;
}
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export function TimelineBadge({ tone, style, children, ...props }: TimelineBadgeProps);
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineIndicatorProps = PartProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineConnectorProps = PartProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineContentProps = PartProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineOppositeContentProps = PartProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineCardProps = PartProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineMetaProps = PartProps;
```

Source: `native/packages/native-timeline/src/Timeline.tsx`

```tsx
export type TimelineMediaProps = PartProps;
```

## Source files

- `native/packages/native-timeline/src/index.ts`
- `native/packages/native-timeline/src/Timeline.tokens.ts`
- `native/packages/native-timeline/src/Timeline.tsx`
- `native/packages/native-timeline/package.json`
