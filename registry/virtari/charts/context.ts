import { createContext, useContext } from "react";

export interface ActivePoint {
  /** Position in the data. */
  index: number;
  /** The x value, category or slice name under the pointer. */
  label: string;
  /** The value of the series in front, or of the hovered mark. */
  value: number;
  /** The row the point comes from. */
  row: Record<string, unknown>;
}

export interface ChartCardContextValue {
  titleId: string;
  view: "chart" | "table";
  setActive: (point: ActivePoint | null) => void;
}

/** Set by ChartCard. A chart inside a card is named by its title and drives its headline. */
export const ChartCardContext = createContext<ChartCardContextValue | null>(null);
export const useChartCard = () => useContext(ChartCardContext);
