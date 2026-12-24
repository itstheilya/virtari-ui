import type { Theme } from "@virtari-packages/native-core";
import type { HsvaColor } from "./types";

export const PICKER = {
  /** The web picker is 280 wide. Fingers need more, tablets no more than this. */
  maxWidth: 400,
  area: 200,
  track: 24,
  thumb: 28,
  ring: 3,
  gradientTrack: 40,
  preview: 96,
  swatch: 32,
  checker: 6,
} as const;

/** Growth of a thumb while a finger holds it. */
export const THUMB_LIFT = 1.25;

/** Thumbs sit on arbitrary colors, so they carry a white ring with a dark edge. That pair shows on anything. */
export const thumbFrame = (theme: Theme) => ({
  borderWidth: PICKER.ring,
  borderColor: theme.color.white,
  boxShadow: `0px 0px 0px 1px ${theme.color.shadowTint}, 0px 2px 6px 0px ${theme.color.shadowTint}`,
});

/** The color a thumb shows, worked out on the UI thread so it keeps up with the finger. */
export function hsvaCss({ h, s, v, a }: HsvaColor): string {
  "worklet";
  const channel = (n: number) => {
    const k = (n + h / 60) % 6;
    return Math.round(255 * (v / 100) * (1 - (s / 100) * Math.max(0, Math.min(k, 4 - k, 1))));
  };
  return `rgba(${channel(5)}, ${channel(3)}, ${channel(1)}, ${a})`;
}
