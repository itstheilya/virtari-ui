export type PageRangeItem = number | "ellipsis-l" | "ellipsis-r";

/**
 * The page buttons to draw, as 0-based page indexes with an ellipsis where
 * pages are left out. `siblingCount` is how many pages show in the middle window.
 */
export function computePageRange(current: number, total: number, siblingCount: number): PageRangeItem[] {
  const pages: PageRangeItem[] = [];
  if (total <= 0) return pages;
  if (total <= siblingCount + 4) {
    for (let i = 0; i < total; i++) pages.push(i);
    return pages;
  }
  const left = Math.max(Math.min(current - Math.floor(siblingCount / 2), total - 1 - siblingCount), 1);
  const right = Math.min(left + siblingCount - 1, total - 2);
  pages.push(0);
  if (left > 1) pages.push("ellipsis-l");
  for (let i = left; i <= right; i++) pages.push(i);
  if (right < total - 2) pages.push("ellipsis-r");
  pages.push(total - 1);
  return pages;
}
