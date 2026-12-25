import type { CSSProperties } from "react";

/**
 * The corner a panel leaves for what is inside it: its own corner less its
 * border and padding. Spread it on the panel and read `--vds-radius-fit` inside.
 */
export const cornerInside = (padding: string, radius = "var(--vds-radius-card)", bordered = true) =>
  ({ "--vds-radius-fit": `max(var(--vds-radius-xs), ${radius} - ${bordered ? "1px" : "0px"} - ${padding})` }) as CSSProperties;
