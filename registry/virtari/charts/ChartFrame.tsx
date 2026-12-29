import { cn } from "../../lib/utils/cn";
import { useDirection } from "../../lib/utils/useDirection";
import { CHART_MARKS, createFormatter, seriesLabel, type ChartFormat, type ChartSeries } from "../../lib/charts-core";
import { useCallback, useId, useMemo, useRef, useState, type CSSProperties, type ReactNode, type Ref } from "react";
import { seriesColor } from "./color";
import { useChartCard, type ActivePoint } from "./context";

/** Props that every chart takes. */
export interface ChartBaseProps {
  /** Accessible name. Inside a ChartCard the card title is used when this is left out. */
  label?: string;
  /** Plot height in pixels. */
  height?: number;
  /** How values are written: a preset, Intl options, or your own function. */
  format?: ChartFormat;
  /** BCP 47 language tag for numbers. Defaults to the browser's. */
  locale?: string;
  /** Called with the point under the pointer or keyboard cursor, and null when it leaves. */
  onActiveChange?: (point: ActivePoint | null) => void;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLElement>;
}

export interface LegendItem extends ChartSeries {
  /** Shown after the name. */
  value?: string;
}

export interface FrameState {
  rtl: boolean;
  format: (value: number) => string;
  height: number;
  /** Series that are switched on, with their position in the full list so colors stay put. */
  visible: { series: ChartSeries; index: number; color: string }[];
  /** Series or slice being pointed at in the legend or plot. */
  focus: string | null;
  setFocus: (key: string | null) => void;
  dim: (key: string) => boolean;
  setActive: (point: ActivePoint | null) => void;
  /** The chart's name, for a plot that takes focus itself. */
  name: { "aria-label"?: string; "aria-labelledby"?: string };
}

interface ChartFrameProps extends ChartBaseProps {
  kind: string;
  series?: readonly LegendItem[];
  legend?: boolean;
  /** Off for slices, where hiding one would change what the rest add up to. */
  toggleable?: boolean;
  /** The same data as text: a header row, then one row for each mark. */
  table: { head: readonly string[]; rows: readonly (readonly string[])[] };
  summary?: string;
  children: (state: FrameState) => ReactNode;
}

const NO_SERIES: readonly LegendItem[] = [];

/** Shared shell: name, legend, direction, focus state and the table view. */
export function ChartFrame({
  kind, series = NO_SERIES, legend, toggleable = true, table, summary, children,
  label, height = CHART_MARKS.height, format, locale, onActiveChange, className, style, ref,
}: ChartFrameProps) {
  const card = useChartCard();
  const summaryId = useId();
  const root = useRef<HTMLElement | null>(null);
  const rtl = useDirection(root) === "rtl";
  const [hidden, setHidden] = useState<ReadonlySet<string>>(new Set());
  const [focus, setFocus] = useState<string | null>(null);
  const formatter = useMemo(() => createFormatter(format, locale), [format, locale]);
  const cardSetActive = card?.setActive;

  const setActive = useCallback((point: ActivePoint | null) => {
    cardSetActive?.(point);
    onActiveChange?.(point);
  }, [cardSetActive, onActiveChange]);

  const visible = useMemo(
    () => series.map((s, index) => ({ series: s, index, color: seriesColor(s, index) })).filter((s) => !hidden.has(s.series.key)),
    [series, hidden],
  );

  const toggle = (key: string) => {
    setHidden((current) => {
      const next = new Set(current);
      if (!next.delete(key) && next.size < series.length - 1) next.add(key);
      return next;
    });
    setFocus(null);
  };

  return (
    <figure
      ref={(node) => {
        root.current = node;
        if (typeof ref === "function") ref(node);
        else if (ref) ref.current = node;
      }}
      className={cn("vds-chart", className)}
      style={style}
      data-kind={kind}
      aria-label={label}
      aria-labelledby={label ? undefined : card?.titleId}
      aria-describedby={summary ? summaryId : undefined}
    >
      {(legend ?? series.length > 1) && series.length > 0 && (
        <ChartLegend
          items={series}
          hidden={hidden}
          focus={focus}
          onFocusChange={setFocus}
          onToggle={toggleable ? toggle : undefined}
          marker={kind === "line" || kind === "live" ? "line" : "square"}
        />
      )}
      {summary && <p id={summaryId} className="vds-chart-sr">{summary}</p>}
      {card?.view === "table" ? (
        <ChartTable {...table} height={height} />
      ) : (
        <div className="vds-chart-plot" dir="ltr" data-vds-dir="" data-direction={rtl ? "rtl" : "ltr"} style={{ blockSize: height }}>
          {children({
            rtl, format: formatter, height, visible, focus, setFocus, setActive,
            dim: (key) => focus !== null && focus !== key,
            name: label ? { "aria-label": label } : { "aria-labelledby": card?.titleId },
          })}
        </div>
      )}
    </figure>
  );
}

interface ChartLegendProps {
  items: readonly LegendItem[];
  hidden: ReadonlySet<string>;
  focus: string | null;
  onFocusChange: (key: string | null) => void;
  onToggle?: (key: string) => void;
  marker: "line" | "square";
}

function ChartLegend({ items, hidden, focus, onFocusChange, onToggle, marker }: ChartLegendProps) {
  return (
    <ul className="vds-chart-legend">
      {items.map((item, index) => {
        const off = hidden.has(item.key);
        const content = (
          <>
            <span
              className="vds-chart-swatch"
              data-marker={marker}
              data-dashed={item.dashed || undefined}
              style={{ "--_series": seriesColor(item, index) } as CSSProperties}
              aria-hidden="true"
            />
            <span className="vds-chart-legend-label vds-bidi">{seriesLabel(item)}</span>
            {item.value !== undefined && <span className="vds-chart-legend-value">{item.value}</span>}
          </>
        );
        const point = {
          onPointerEnter: () => !off && onFocusChange(item.key),
          onPointerLeave: () => onFocusChange(null),
        };
        return (
          <li key={item.key} data-dim={(focus !== null && focus !== item.key) || undefined} data-off={off || undefined}>
            {onToggle ? (
              <button
                type="button"
                className="vds-chart-legend-item"
                aria-pressed={!off}
                onClick={() => onToggle(item.key)}
                onFocus={(event) => event.currentTarget.matches(":focus-visible") && point.onPointerEnter()}
                onBlur={point.onPointerLeave}
                {...point}
              >
                {content}
              </button>
            ) : (
              <span className="vds-chart-legend-item" {...point}>{content}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

function ChartTable({ head, rows, height }: ChartFrameProps["table"] & { height: number }) {
  return (
    <div className="vds-chart-table" style={{ maxBlockSize: height }} tabIndex={0} role="region" aria-label={head.join(", ")}>
      <table>
        <thead>
          <tr>{head.map((cell, i) => <th key={i} scope="col">{cell}</th>)}</tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={i}>
              {row.map((cell, j) => (j === 0 ? <th key={j} scope="row">{cell}</th> : <td key={j}>{cell}</td>))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
