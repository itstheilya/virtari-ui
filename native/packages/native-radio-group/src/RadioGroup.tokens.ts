import type { ControlSize, TextSize, Theme } from "@virtari-packages/native-core";
import type { ChoiceSize } from "@virtari-packages/native-checkbox";
import { glassPill } from "@virtari-packages/native-primitives";

export const DOT_SIZES: Record<ChoiceSize, number> = { sm: 6, md: 8, lg: 10 };

/** Space between the edge of the track and a segment. */
export const SEGMENT_INSET = 3;
export const SEGMENTED_SIZES: Record<ChoiceSize, { height: ControlSize; padding: keyof Theme["space"]; text: TextSize; icon: number }> = {
  sm: { height: "sm", padding: 2.5, text: "xs", icon: 16 },
  md: { height: "md", padding: 3, text: "sm", icon: 18 },
  lg: { height: "lg", padding: 4, text: "sm", icon: 20 },
};

/** `glass`: the track is drawn as glass, and the tile rests on it as a soft darker pill without a shadow. */
export const segmentedPaint = (theme: Theme, glass = false) => ({
  track: glass ? "transparent" : theme.color.bgMuted,
  // The tile must be the lighter of the two in both schemes.
  tile: glass ? glassPill(theme) : theme.isDark ? theme.palette.neutral[6] : theme.color.surface,
  shadow: glass ? null : theme.shadow.sm,
});

/** Half a row at most, so the pill mode does not bend a vertical track around its labels. */
export const segmentedRadius = (theme: Theme, size: ChoiceSize, capsule = false) => Math.min(capsule ? theme.radius.full : theme.radius.segmented, theme.size[SEGMENTED_SIZES[size].height] / 2);
