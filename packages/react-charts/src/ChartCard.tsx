import { cn } from "@virtari-packages/utils";
import type { ChartFormat } from "@virtari-packages/charts-core";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { IconChartHistogram, IconTable } from "@virtari-packages/react-icons";
import { useCallback, useId, useMemo, useState, type ComponentPropsWithoutRef, type ReactNode } from "react";
import { ChartCardContext, type ActivePoint } from "./context";
import { ChartDelta, ChartValue } from "./ChartValue";

export interface ChartCardProps extends Omit<ComponentPropsWithoutRef<typeof Card>, "title"> {
  title: ReactNode;
  description?: ReactNode;
  /** Headline number. While a point is active it shows that point's value instead. */
  value?: number;
  /** Text beside the headline at rest, such as "Last 12 months". */
  caption?: ReactNode;
  /** Relative change beside the headline: 0.12 is +12%. */
  change?: number | null;
  lowerIsBetter?: boolean;
  format?: ChartFormat;
  locale?: string;
  /** Picks the headline number for an active point. Defaults to the point's own value. */
  activeValue?: (point: ActivePoint) => number;
  /** Controls at the end of the header, such as a period switch. */
  actions?: ReactNode;
  footer?: ReactNode;
  /** Names for the table switch. Pass false to leave the switch out. */
  tableToggle?: false | { showTable: string; showChart: string };
}

const TABLE_TOGGLE = { showTable: "Show as table", showChart: "Show as chart" };

export function ChartCard({
  title, description, value, caption, change, lowerIsBetter, format, locale, activeValue, actions, footer,
  tableToggle = TABLE_TOGGLE, className, children, ...props
}: ChartCardProps) {
  const titleId = useId();
  const [view, setView] = useState<"chart" | "table">("chart");
  const [active, setActiveState] = useState<ActivePoint | null>(null);
  const setActive = useCallback((point: ActivePoint | null) => setActiveState(point), []);
  const context = useMemo(() => ({ titleId, view, setActive }), [titleId, view, setActive]);
  const shown = active ? (activeValue?.(active) ?? active.value) : value;

  return (
    <ChartCardContext.Provider value={context}>
      <Card {...props} className={cn("vds-chart-card", className)}>
        <CardHeader className="vds-chart-card-header">
          <div className="vds-chart-card-heading">
            <CardTitle id={titleId}>{title}</CardTitle>
            {description && <CardDescription>{description}</CardDescription>}
          </div>
          <div className="vds-chart-card-actions">
            {actions}
            {tableToggle && (
              <Button
                variant="ghost"
                color="contrast"
                size="sm"
                iconOnly
                aria-label={view === "chart" ? tableToggle.showTable : tableToggle.showChart}
                onClick={() => {
                  setActiveState(null);
                  setView(view === "chart" ? "table" : "chart");
                }}
              >
                {view === "chart" ? <IconTable aria-hidden="true" /> : <IconChartHistogram aria-hidden="true" />}
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="vds-chart-card-content">
          {value !== undefined && shown !== undefined && (
            <div className="vds-chart-headline">
              <ChartValue value={shown} format={format} locale={locale} />
              {active ? (
                <span className="vds-chart-caption vds-bidi" dir="auto">{active.label}</span>
              ) : (
                <>
                  {change !== undefined && <ChartDelta change={change} lowerIsBetter={lowerIsBetter} locale={locale} />}
                  {caption && <span dir="auto" className="vds-chart-caption vds-bidi">{caption}</span>}
                </>
              )}
            </div>
          )}
          {children}
        </CardContent>
        {footer && <CardFooter>{footer}</CardFooter>}
      </Card>
    </ChartCardContext.Provider>
  );
}
