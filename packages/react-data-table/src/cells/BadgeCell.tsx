import { Badge } from "@virtari-packages/react-badge";
import type { BadgeVariant } from "@virtari-packages/react-badge";
import type { ReactNode } from "react";
import { cn } from "@virtari-packages/utils";

export interface BadgeCellProps {
  variant?: BadgeVariant;
  children: ReactNode;
  className?: string;
}

export function BadgeCell({ variant, children, className }: BadgeCellProps) {
  return (
    <Badge variant={variant} className={cn("vds-data-table-badge-cell", className)}>
      {children}
    </Badge>
  );
}

export type StatusTone =
  | "success"
  | "warning"
  | "danger"
  | "info"
  | "neutral";

export interface StatusBadgeCellProps {
  tone: StatusTone;
  label: ReactNode;
  withDot?: boolean;
  /** "pill" = tinted background + dot (default), "text" = colored text only. */
  variant?: "pill" | "text";
  className?: string;
}

/** Status of a row: a tinted badge with a dot, or colored text with a dot. */
export function StatusBadgeCell({
  tone,
  label,
  withDot = true,
  variant = "pill",
  className,
}: StatusBadgeCellProps) {
  return (
    <Badge
      color={tone}
      variant="soft"
      dot={withDot}
      data-tone={tone}
      data-status={variant}
      className={cn("vds-data-table-status-cell", className)}
    >
      {label}
    </Badge>
  );
}
