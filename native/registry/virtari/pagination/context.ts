import { createContext, useContext, type ReactNode } from "react";
import type { PaginationSize } from "./Pagination.tokens";

/** Every built-in word, so the control can speak the app's language. */
export interface PaginationLabels {
  navigation: string;
  previous: string;
  next: string;
  page: (number: number) => string;
  rowsPerPage: string;
  range: (range: { start: number; end: number; total: number }) => ReactNode;
}

export const PAGINATION_LABELS: PaginationLabels = {
  navigation: "Pagination",
  previous: "Previous page",
  next: "Next page",
  page: (number) => `Page ${number}`,
  rowsPerPage: "Rows per page",
  range: ({ start, end, total }) => `${start}–${end} of ${total}`,
};

export interface PaginationContextValue {
  /** 0-based. */
  page: number;
  pageSize: number;
  total: number;
  pageCount: number;
  pageSizeOptions: number[];
  siblingCount: number;
  size: PaginationSize;
  canPrev: boolean;
  canNext: boolean;
  labels: PaginationLabels;
  setPage: (page: number) => void;
  setPageSize: (size: number) => void;
}

export const PaginationContext = createContext<PaginationContextValue | null>(null);

export function usePaginationContext(): PaginationContextValue {
  const context = useContext(PaginationContext);
  if (!context) throw new Error("Virtari Pagination: its parts belong inside <Pagination.Root>.");
  return context;
}
