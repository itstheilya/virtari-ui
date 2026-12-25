# @virtari-packages/native-carousel API snapshot

Version: 0.1.0. Export entry points (exact package.json map):

```json
{
  ".": "./src/index.ts",
  "./package.json": "./package.json"
}
```

React Native packages ship no stylesheet. Styles are objects built from the theme.

## Public symbols

- `Carousel` (export) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselSlide` (export) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselProps` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselRef` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselSlideProps` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselColor` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselEffect` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselPaginationLook` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselPaginationPosition` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselShape` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselSize` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.
- `CarouselVariant` (type) from `@virtari-packages/native-carousel`; source: `native/packages/native-carousel/src/index.ts`.

## Source type declarations

Source: `native/packages/native-carousel/src/Carousel.tokens.ts`

```tsx
export type CarouselColor = Intent | "neutral";
```

Source: `native/packages/native-carousel/src/Carousel.tokens.ts`

```tsx
export type CarouselVariant = "default" | "inside" | "outside" | "minimal" | "solid";
```

Source: `native/packages/native-carousel/src/Carousel.tokens.ts`

```tsx
export type CarouselSize = "xs" | "sm" | "md" | "lg";
```

Source: `native/packages/native-carousel/src/Carousel.tokens.ts`

```tsx
export type CarouselShape = "pill" | "square";
```

Source: `native/packages/native-carousel/src/Carousel.tokens.ts`

```tsx
export type CarouselPaginationLook = "bullets" | "bars" | "fraction";
```

Source: `native/packages/native-carousel/src/Carousel.tokens.ts`

```tsx
export type CarouselPaginationPosition = "bottom" | "top" | "outside";
```

Source: `native/packages/native-carousel/src/Carousel.tokens.ts`

```tsx
export type CarouselEffect = "slide" | "fade" | "coverflow";
```

Source: `native/packages/native-carousel/src/Carousel.tsx`

```tsx
export interface CarouselRef {
  slideTo: (index: number) => void;
  slideNext: () => void;
  slidePrev: () => void;
  play: () => void;
  pause: () => void;
  readonly activeIndex: number;
}
```

Source: `native/packages/native-carousel/src/Carousel.tsx`

```tsx
export interface CarouselProps extends Omit<ViewProps, "ref"> {
  /** Color of the buttons and the active dot. */
  color?: CarouselColor;
  /** Look and place of the buttons. */
  variant?: CarouselVariant;
  size?: CarouselSize;
  shape?: CarouselShape;
  /** Previous and next buttons. */
  navigation?: boolean;
  prevIcon?: ReactNode;
  nextIcon?: ReactNode;
  prevLabel?: string;
  nextLabel?: string;
  /** Dots that show and change the slide. Default true, so there is always a way without swiping. */
  pagination?: boolean;
  /** Over ten pages `fraction` is drawn whatever you choose. */
  paginationLook?: CarouselPaginationLook;
  paginationPosition?: CarouselPaginationPosition;
  /** Moves on by itself and draws a pause button. */
  autoplay?: boolean | { delay?: number };
  pauseLabel?: string;
  playLabel?: string;
  /** Spoken for a slide. */
  slideLabel?: (slide: number, count: number) => string;
  effect?: CarouselEffect;
  /** Vertical needs a height on the carousel. */
  orientation?: "horizontal" | "vertical";
  /** Slides visible at once. `1.2` lets the next one peek in. */
  slidesPerView?: number;
  /** Narrowest a slide may get, in points. A wide carousel then shows as many more as fit, on top of `slidesPerView`. */
  minSlideWidth?: number;
  /** Points between slides. */
  spaceBetween?: number;
  centeredSlides?: boolean;
  /** Goes on from the last slide to the first. Needs more slides than are visible. */
  loop?: boolean;
  initialSlide?: number;
  onSlideChange?: (index: number) => void;
  allowTouchMove?: boolean;
  topSlot?: ReactNode;
  bottomSlot?: ReactNode;
  /** One element per slide. */
  children?: ReactNode;
  style?: StyleProp<ViewStyle>;
  ref?: Ref<CarouselRef>;
}
```

Source: `native/packages/native-carousel/src/Carousel.tsx`

```tsx
export function Carousel({
  color = "primary", variant = "default", size = "md", shape = "pill", navigation = false, prevIcon, nextIcon, prevLabel = "Previous slide", nextLabel = "Next slide",
  pagination = true, paginationLook = "bullets", paginationPosition = "bottom", autoplay = false, pauseLabel = "Pause", playLabel = "Play",
  slideLabel = (slide, count) => `Slide ${slide} of ${count}`, effect = "slide", orientation = "horizontal", slidesPerView = 1, minSlideWidth, spaceBetween = 0, centeredSlides = false,
  loop = false, initialSlide = 0, onSlideChange, allowTouchMove = true, topSlot, bottomSlot, children, style, ref, accessibilityLabel = "Carousel", ...props
}: CarouselProps);
```

Source: `native/packages/native-carousel/src/Carousel.tsx`

```tsx
export type CarouselSlideProps = Omit<ViewProps, "ref"> & { ref?: Ref<ViewRef> };
```

Source: `native/packages/native-carousel/src/Carousel.tsx`

```tsx
export function CarouselSlide({ style, children, ...props }: CarouselSlideProps);
```

Source: `native/packages/native-carousel/src/Dots.tsx`

```tsx
export function Dots({ offset, track, active, look, vertical, dot, gap, color, label, value, onSelect }: DotsProps);
```

Source: `native/packages/native-carousel/src/geometry.ts`

```tsx
export interface Track { count: number; step: number; maxOffset: number; maxIndex: number; loop: boolean }
```

Source: `native/packages/native-carousel/src/geometry.ts`

```tsx
export function measureTrack({ room, count, perView, gap, centered, loop }: { room: number; count: number; perView: number; gap: number; centered: boolean; loop: boolean });
```

Source: `native/packages/native-carousel/src/geometry.ts`

```tsx
export function progressOf(offset: number, track: Track);
```

Source: `native/packages/native-carousel/src/geometry.ts`

```tsx
export function landing({ offset, from, velocity, track, reach, flick, commit, thrown }: {
  offset: number; from: number; velocity: number; track: Track; reach: number; flick: number; commit: number; thrown: number;
});
```

## Source files

- `native/packages/native-carousel/src/Carousel.tokens.ts`
- `native/packages/native-carousel/src/Carousel.tsx`
- `native/packages/native-carousel/src/Dots.tsx`
- `native/packages/native-carousel/src/geometry.ts`
- `native/packages/native-carousel/src/index.ts`
- `native/packages/native-carousel/package.json`
