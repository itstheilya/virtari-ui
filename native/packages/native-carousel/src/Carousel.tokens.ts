import type { ButtonColor, ButtonSize, ButtonVariant } from "@virtari-packages/native-button";
import type { Intent, Theme } from "@virtari-packages/native-core";

export type CarouselColor = Intent | "neutral";
export type CarouselVariant = "default" | "inside" | "outside" | "minimal" | "solid";
export type CarouselSize = "xs" | "sm" | "md" | "lg";
export type CarouselShape = "pill" | "square";
export type CarouselPaginationLook = "bullets" | "bars" | "fraction";
export type CarouselPaginationPosition = "bottom" | "top" | "outside";
export type CarouselEffect = "slide" | "fade" | "coverflow";

type Step = keyof Theme["space"];
export const CAROUSEL_SIZES: Record<CarouselSize, { button: ButtonSize; icon: number; offset: Step; dot: number; gap: number }> = {
  xs: { button: "xs", icon: 14, offset: 2, dot: 6, gap: 6 },
  sm: { button: "sm", icon: 16, offset: 2.5, dot: 7, gap: 7 },
  md: { button: "md", icon: 18, offset: 3, dot: 8, gap: 8 },
  lg: { button: "lg", icon: 22, offset: 4, dot: 10, gap: 10 },
};
export const NAV_VARIANT: Record<CarouselVariant, ButtonVariant> = { default: "outline", inside: "solid", outside: "outline", minimal: "ghost", solid: "solid" };
export const navColor = (color: CarouselColor): ButtonColor => (color === "neutral" ? "contrast" : color);
export const accentColor = ({ color }: Theme, name: CarouselColor) => (name === "neutral" ? color.text : name === "warning" ? color.borderWarningStrong : color[`${name}Solid`]);

export const BAR_LENGTH = 20;
export const BAR_THICKNESS = 4;
/** More dots than this cannot be told apart or hit, so a number takes over. */
export const MAX_DOTS = 10;

/** Points per second above which letting go is a flick. */
export const FLICK = 250;
/** Part of a slide a slow drag has to cover to move on. */
export const COMMIT = 0.35;
/** Seconds of its speed a release is worth when several slides are visible. */
export const THROW = 0.18;
/** How far the track gives past the first and last slide. */
export const GIVE = 72;
export const AUTOPLAY_DELAY = 5000;
