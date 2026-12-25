import { createContext, useContext, type ReactNode } from "react";
import { innerRadius } from "@virtari-packages/native-tokens";
import { useTheme } from "./theme";

const CornerContext = createContext(Number.POSITIVE_INFINITY);
const OuterContext = createContext<number | undefined>(undefined);

export interface CornerInsideProps {
  /** The corner of the surface around the children. */
  outer: number;
  /** Everything between the edge of that surface and the children: border and padding. */
  gap: number;
  children?: ReactNode;
}

/** Tells the parts inside a surface how round they may be: its corner less the gap, and never less than the smallest corner of the theme. */
export function CornerInside({ outer, gap, children }: CornerInsideProps) {
  const theme = useTheme();
  return (
    <OuterContext.Provider value={outer}>
      <CornerContext.Provider value={innerRadius(outer, gap, theme.radius.xs)}>{children}</CornerContext.Provider>
    </OuterContext.Provider>
  );
}

/**
 * The corner of a card, a panel or another part with several lines: its own role, or less inside a surface.
 * Fields and one-line controls keep their own role and do not ask.
 */
export const useCorner = (own: number): number => Math.min(own, useContext(CornerContext));

/**
 * The corner of an item that fills the width of a list: the corner of the menu or sheet around it, less the gap between them.
 * Pressed, hovered and selected share it. `own` is for a list with no surface around it.
 */
export function useItemCorner(gap: number, own: number): number {
  const theme = useTheme();
  const outer = useContext(OuterContext);
  return outer === undefined ? own : innerRadius(outer, gap, theme.radius.xs);
}

/**
 * The corner of a one-line row that keeps its own shape, such as a navigation item or a tree row.
 * On a surface with little padding it is as round as that surface leaves it, because a squarer row would cut across the corner.
 */
export function useRowCorner(own: number): number {
  const room = useContext(CornerContext);
  return Number.isFinite(room) ? Math.max(own, room) : own;
}
