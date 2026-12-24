import type { TabsSize } from "@virtari-packages/native-tabs";

export type SegmentedControlSize = "sm" | "md" | "lg";

/** The track is the segmented Tabs track, so both controls look and move alike. */
export const SEGMENTED_VARIANT = "segmented" as const;
export const SEGMENTED_SIZES: Record<SegmentedControlSize, TabsSize> = { sm: "sm", md: "md", lg: "lg" };
