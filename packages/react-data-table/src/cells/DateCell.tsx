import { cn } from "@virtari-packages/utils";

export type DateFormat =
  | "short"
  | "medium"
  | "long"
  | "relative"
  | ((d: Date) => string);

export interface DateCellProps {
  value: Date | string | number | null | undefined;
  format?: DateFormat;
  locale?: string;
  className?: string;
}

/** `new Date("2026-01-15")` is UTC midnight, which is the previous day west of
 * Greenwich. A date without a time is a calendar day, so read it as local. */
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function parseValue(value: Date | string | number): Date {
  const parts = typeof value === "string" ? DATE_ONLY.exec(value) : null;
  return parts
    ? new Date(Number(parts[1]), Number(parts[2]) - 1, Number(parts[3]))
    : new Date(value);
}

function formatRelative(d: Date, locale?: string): string {
  const now = Date.now();
  const diff = (now - d.getTime()) / 1000;
  const abs = Math.abs(diff);
  const units: [number, Intl.RelativeTimeFormatUnit][] = [
    [60, "second"],
    [3600, "minute"],
    [86400, "hour"],
    [604800, "day"],
    [2592000, "week"],
    [31536000, "month"],
    [Infinity, "year"],
  ];
  const rtf = new Intl.RelativeTimeFormat(locale, { numeric: "auto" });
  const divisors = [1, 60, 3600, 86400, 604800, 2592000, 31536000];
  for (let i = 0; i < units.length; i++) {
    const [limit, unit] = units[i]!;
    if (abs < limit) {
      const value = Math.round(-diff / divisors[i]!);
      return rtf.format(value, unit);
    }
  }
  return d.toLocaleDateString();
}

export function DateCell({
  value,
  format = "medium",
  locale,
  className,
}: DateCellProps) {
  if (value == null || value === "") {
    return <span className={cn("vds-data-table-date-cell", className)}>—</span>;
  }
  const d = parseValue(value);
  if (Number.isNaN(d.getTime())) {
    return <span className={cn("vds-data-table-date-cell", className)}>—</span>;
  }

  let text: string;
  if (typeof format === "function") {
    text = format(d);
  } else if (format === "relative") {
    text = formatRelative(d, locale);
  } else {
    const dateStyle =
      format === "short" ? "short" : format === "long" ? "long" : "medium";
    text = new Intl.DateTimeFormat(locale, { dateStyle }).format(d);
  }

  const dateOnly = typeof value === "string" && DATE_ONLY.test(value);
  return (
    <time
      dateTime={dateOnly ? value : d.toISOString()}
      title={dateOnly ? d.toLocaleDateString(locale) : d.toLocaleString(locale)}
      className={cn("vds-data-table-date-cell", className)}
    >
      {text}
    </time>
  );
}
