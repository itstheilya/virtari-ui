import { createContext, useContext } from "react";
import type { SharedValue } from "react-native-reanimated";
import type { TravelBox } from "@virtari-packages/native-primitives";
import type { TabsOrientation } from "./Tabs.tokens";

/** Where the indicator rests on one tab, measured from the physical left of the list. */
export interface TabBox extends TravelBox { value: string; disabled: boolean }

export interface TabsContextValue {
  value: string | null;
  select: (value: string) => void;
  orientation: TabsOrientation;
  rtl: boolean;
  /** Tabs are `tab`. SegmentedControl reuses the list with `radio`. */
  itemRole: "tab" | "radio";
  disabled: boolean;
  readOnly: boolean;
  /** Which way the selection last moved, for the panel that arrives: 1 forward, -1 back, 0 before any change. */
  side: number;
  swipe: { enabled: boolean; threshold: number; maxOffset: number };
  /** Tab values in reading order, written by the list. */
  order: { current: string[] };
  current: SharedValue<string | null>;
  /** Tabs in reading order, written by the list and read by a swipe on the content. */
  boxes: SharedValue<TabBox[]>;
  /** A swipe on the content pulls the indicator from one tab toward another by this share, 0 to 1. */
  pull: SharedValue<number>;
  pullFrom: SharedValue<string | null>;
  pullTo: SharedValue<string | null>;
}

export const TabsContext = createContext<TabsContextValue | null>(null);

export function useTabs(): TabsContextValue {
  const context = useContext(TabsContext);
  if (!context) throw new Error("Virtari Tabs: TabsList, TabsTrigger, TabsContent and TabsPanels belong inside <Tabs>.");
  return context;
}

/** The next tab that can be selected in a direction, or null at the end. A panel without a tab counts. */
export function neighbour(boxes: TabBox[], order: string[] | null, current: string | null, step: number): string | null {
  "worklet";
  const names = order ?? boxes.map((box) => box.value);
  let index = current === null ? -1 : names.indexOf(current);
  if (index < 0) return null;
  for (index += step; index >= 0 && index < names.length; index += step) {
    const name = names[index]!;
    const box = boxes.find((entry) => entry.value === name);
    if (!box || !box.disabled) return name;
  }
  return null;
}
