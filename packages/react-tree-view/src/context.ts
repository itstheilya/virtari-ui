import { createContext, useContext } from "react";

export type TreeSelectionMode = "none" | "single" | "multiple";

export interface TreeViewContextValue {
  expandedIds: Set<string>;
  selectedIds: Set<string>;
  selectionMode: TreeSelectionMode;
  toggleExpand: (id: string) => void;
  toggleSelect: (id: string) => void;
  /** Row currently in the page tab order (roving tabindex). */
  tabStopId: string | undefined;
  setTabStopId: (id: string) => void;
  level: number;
}

export const TreeViewContext = createContext<TreeViewContextValue>({
  expandedIds: new Set(),
  selectedIds: new Set(),
  selectionMode: "none",
  toggleExpand: () => {},
  toggleSelect: () => {},
  tabStopId: undefined,
  setTabStopId: () => {},
  level: 0,
});

export function useTreeViewContext() {
  return useContext(TreeViewContext);
}
