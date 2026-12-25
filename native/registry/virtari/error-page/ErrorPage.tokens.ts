/** What went wrong. Each kind has its own picture of the same small window. */
export type ErrorPageKind = "crash" | "not-found" | "offline" | "forbidden" | "maintenance";

export const ERROR_PAGE = {
  /** Widest a line of words gets, and the technical details. */
  textWidth: 448,
  detailsWidth: 640,
  /** Buttons one above the other stop growing here. */
  actionsWidth: 320,
  /** A region is never a thin strip. */
  regionHeight: 384,
  iconSize: 64,
  chevron: 16,
};

export const ART = {
  width: { screen: 240, region: 192 },
  grid: [240, 160] as const,
  /** Largest corner of the drawn window, in grid units. */
  corner: 20,
  outline: 1.5,
};

/** Where a loose part starts, in grid units and degrees, before it moves to where it is drawn. */
export type ArtStart = { x?: number; y?: number; turn?: number };
export const ART_DELAY = 150;
