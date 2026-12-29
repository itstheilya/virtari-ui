import type { ReactNode } from "react";
import { bidiText } from "../../../lib/utils/bidiText";
import { cn } from "../../../lib/utils/cn";

export interface TextCellProps {
  value?: ReactNode;
  /** Visual weight — default "regular". */
  weight?: "regular" | "medium" | "semibold";
  /** Force ellipsis truncation with `title` fallback. */
  truncate?: boolean;
  /** Muted color tone. */
  muted?: boolean;
  className?: string;
}

export function TextCell({
  value,
  weight = "regular",
  truncate = true,
  muted = false,
  className,
}: TextCellProps) {
  const title = typeof value === "string" ? value : undefined;
  return (
    <span
      title={truncate ? title : undefined}
      data-weight={weight}
      data-muted={muted ? "" : undefined}
      data-truncate={truncate ? "" : undefined}
      dir="auto" className={cn("vds-data-table-text-cell vds-bidi", className)}
    >
      {bidiText(value ?? "—")}
    </span>
  );
}
