import { useEffect, useRef, useState } from "react";
import type { ReactNode } from "react";
import type { Row } from "@tanstack/react-table";

const BATCH = 60;

/** Draws the first rows at once and the rest while the reader scrolls towards
 * them, so a view of thousands of cards opens as fast as a short one. */
export function RowBatch({
  rows,
  render,
}: {
  rows: Row<unknown>[];
  render: (row: Row<unknown>, index: number) => ReactNode;
}) {
  const [count, setCount] = useState(BATCH);
  const sentinel = useRef<HTMLDivElement>(null);
  const more = rows.length > count;
  useEffect(() => {
    if (!more || !sentinel.current) return;
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) setCount((value) => value + BATCH);
      },
      { rootMargin: "800px" },
    );
    observer.observe(sentinel.current);
    return () => observer.disconnect();
  }, [more, count]);
  return (
    <>
      {rows.slice(0, count).map(render)}
      {more && <div ref={sentinel} aria-hidden="true" className="vds-data-table-more" />}
    </>
  );
}
