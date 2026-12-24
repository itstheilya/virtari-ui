import type { TextSize } from "@virtari-packages/native-core";
import type { SelectSize } from "@virtari-packages/native-select";

/** Two lines fit in the field from `md` on. Smaller fields show the name alone. */
export const TRIGGER: Record<SelectSize, { flag: number; name: TextSize; native: TextSize | null }> = {
  "2xs": { flag: 16, name: "xs", native: null },
  xs: { flag: 18, name: "xs", native: null },
  sm: { flag: 20, name: "sm", native: null },
  md: { flag: 24, name: "sm", native: "xs" },
  lg: { flag: 26, name: "base", native: "xs" },
  xl: { flag: 28, name: "base", native: "xs" },
  "2xl": { flag: 30, name: "base", native: "sm" },
};
export const OPTION = { flag: 28, name: "base", native: "sm" } as const;
export const LABEL = { one: { flag: 20, name: "sm", native: null }, two: { flag: 24, name: "sm", native: "xs" } } as const;
