import { glassSelection, type ControlSize, type TextSize, type Theme } from "@virtari-packages/native-core";
import type { ChoiceSize } from "@virtari-packages/native-checkbox";

export const DOT_SIZES: Record<ChoiceSize, number> = { sm: 6, md: 8, lg: 10 };

/** Space between the edge of the track and a segment. */
export const SEGMENT_INSET = 3;
export const SEGMENTED_SIZES: Record<ChoiceSize, { height: ControlSize; padding: keyof Theme["space"]; text: TextSize; icon: number }> = {
  sm: { height: "sm", padding: 2.5, text: "xs", icon: 16 },
  md: { height: "md", padding: 3, text: "sm", icon: 20 },
  lg: { height: "lg", padding: 4, text: "sm", icon: 20 },
};

/** `glass`: the track is drawn as glass, and the tile rests on it as a raised, nearly opaque pill. */
export function segmentedPaint(theme: Theme, glass = false) {
  const { color } = theme;
  if (glass) {
    const { fill, shadow, ink, quietInk, track } = glassSelection(theme);
    return { track: "transparent", dye: track, tile: fill, shadow, ink: quietInk, inkActive: ink };
  }
  return {
    track: color.bgMuted,
    dye: undefined,
    // The tile must be the lighter of the two in both schemes.
    tile: theme.isDark ? theme.palette.neutral[6] : color.surface,
    shadow: theme.shadow.sm,
    ink: color.textMuted,
    inkActive: color.text,
  };
}

/** Half a row at most, so the pill mode does not bend a vertical track around its labels. */
export const segmentedRadius = (theme: Theme, size: ChoiceSize, capsule = false) => Math.min(capsule ? theme.radius.full : theme.radius.segmented, theme.size[SEGMENTED_SIZES[size].height] / 2);
