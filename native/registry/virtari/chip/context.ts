import { createContext, useContext } from "react";
import type { ChipPaint, ChipSize } from "./Chip.tokens";

export interface ChipContextValue {
  size: ChipSize;
  paint: ChipPaint;
  disabled: boolean;
  /** The whole chip is a button, so the remove button inside it is reached through the chip. */
  interactive: boolean;
  words: string;
  setRemove: (action: { label: string; run: () => void } | null) => void;
}
export const ChipContext = createContext<ChipContextValue | null>(null);

export function useChip(part: string): ChipContextValue {
  const chip = useContext(ChipContext);
  if (!chip) throw new Error(`Virtari ${part} belongs inside a Chip.`);
  return chip;
}
