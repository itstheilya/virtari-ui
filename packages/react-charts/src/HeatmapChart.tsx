import { createFormatter, heatLevel, type HeatCell } from "@virtari-packages/charts-core";
import { useMemo, useState, type CSSProperties, type KeyboardEvent } from "react";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { FloatingTip, type TipState } from "./ChartTooltip";

export interface HeatmapChartProps extends Omit<ChartBaseProps, "height"> {
  rows: readonly string[];
  columns: readonly string[];
  cells: readonly HeatCell[];
  /** Text for columns whose key is not meant to be read. An empty string leaves the label out. */
  columnLabels?: Readonly<Record<string, string>>;
  /** "square" shades by value. "dot" grows by value, which also reads without color. */
  variant?: "square" | "dot";
  /** The value of the strongest color. Defaults to the largest value. */
  max?: number;
  /** Words at the two ends of the color key. */
  labels?: { less: string; more: string };
  /** Text for the title of the tooltip. */
  describeCell?: (cell: { row: string; column: string }) => string;
}

const LABELS = { less: "Less", more: "More" };

export function HeatmapChart({
  rows, columns, cells, columnLabels, variant = "square", max, labels = LABELS, describeCell = (c) => `${c.row}, ${c.column}`, ...frame
}: HeatmapChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const values = useMemo(() => new Map(cells.map((cell) => [`${cell.row}\n${cell.column}`, cell.value])), [cells]);
  const top = max ?? Math.max(...cells.map((cell) => cell.value), 0);
  return (
    <ChartFrame
      {...frame}
      kind="heatmap"
      table={{
        head: ["", ...rows],
        rows: columns.map((c) => [columnLabels?.[c] || c, ...rows.map((r) => { const v = values.get(`${r}\n${c}`); return v === undefined ? "–" : write(v); })]),
      }}
    >
      {(state) => (
        <HeatGrid rows={rows} columns={columns} values={values} max={top} columnLabels={columnLabels} variant={variant} labels={labels} describe={describeCell} state={state} />
      )}
    </ChartFrame>
  );
}

function HeatGrid({ rows, columns, values, max, columnLabels, variant, labels, describe, state }: {
  rows: readonly string[]; columns: readonly string[]; values: ReadonlyMap<string, number>; max: number; columnLabels?: Readonly<Record<string, string>>;
  variant: "square" | "dot"; labels: { less: string; more: string }; describe: (cell: { row: string; column: string }) => string; state: FrameState;
}) {
  const [tip, setTip] = useState<TipState | null>(null);
  const [cursor, setCursor] = useState<[row: number, column: number] | null>(null);

  const show = (r: number, c: number, grid: HTMLElement) => {
    const cell = grid.querySelector<HTMLElement>(`[data-cell="${r}-${c}"]`);
    const plot = grid.closest<HTMLElement>(".vds-chart-fill");
    const row = rows[r];
    const column = columns[c];
    if (!cell || !plot || row === undefined || column === undefined) return;
    const value = values.get(`${row}\n${column}`);
    const a = cell.getBoundingClientRect();
    const b = plot.getBoundingClientRect();
    setCursor([r, c]);
    setTip({ x: a.left - b.left + a.width / 2, y: a.top - b.top, title: describe({ row, column }), rows: [{ key: "v", label: "", value: value === undefined ? "–" : state.format(value) }] });
    state.setActive({ index: r * columns.length + c, label: describe({ row, column }), value: value ?? 0, row: { row, column, value } });
  };
  const leave = () => {
    setCursor(null);
    setTip(null);
    state.setActive(null);
  };
  const onKeyDown = (event: KeyboardEvent<HTMLElement>) => {
    const [r, c] = cursor ?? [0, -1];
    const forward = state.rtl ? -1 : 1;
    const move = { ArrowRight: [0, forward], ArrowLeft: [0, -forward], ArrowDown: [1, 0], ArrowUp: [-1, 0] }[event.key];
    if (event.key === "Escape") leave();
    if (!move) return;
    event.preventDefault();
    const clamp = (value: number, count: number) => Math.min(count - 1, Math.max(0, value));
    show(clamp(r + move[0]!, rows.length), clamp(c + move[1]!, columns.length), event.currentTarget);
  };

  return (
    <div className="vds-chart-fill" dir={state.rtl ? "rtl" : "ltr"}>
      <div
        className="vds-chart-heat"
        data-variant={variant}
        style={{ "--_columns": columns.length } as CSSProperties}
        tabIndex={0}
        role="group"
        aria-roledescription="chart"
        {...state.name}
        onKeyDown={onKeyDown}
        onBlur={leave}
        onPointerLeave={leave}
        onPointerOver={(event) => {
          const at = (event.target as HTMLElement).dataset.cell?.split("-").map(Number);
          if (at) show(at[0]!, at[1]!, event.currentTarget);
        }}
      >
        {rows.map((row, r) => (
          <div key={row} className="vds-chart-heat-row" aria-hidden="true">
            <span dir="auto" className="vds-chart-heat-label vds-bidi">{row}</span>
            {columns.map((column, c) => {
              const value = values.get(`${row}\n${column}`);
              return (
                <span
                  key={column}
                  className="vds-chart-heat-cell"
                  data-cell={`${r}-${c}`}
                  data-empty={value === undefined || undefined}
                  data-active={(cursor?.[0] === r && cursor[1] === c) || undefined}
                  style={{
                    "--_level": `var(--vds-color-chart-scale-${heatLevel(value ?? 0, max)})`,
                    "--_size": Math.sqrt(Math.max(0, value ?? 0) / (max || 1)),
                    "--_i": Math.min(r + c, 40),
                  } as CSSProperties}
                />
              );
            })}
          </div>
        ))}
        <div className="vds-chart-heat-row" aria-hidden="true">
          <span dir="auto" className="vds-chart-heat-label vds-bidi" />
          {columns.map((column) => <span key={column} className="vds-chart-heat-column"><span>{columnLabels ? columnLabels[column] : column}</span></span>)}
        </div>
      </div>
      <div className="vds-chart-heat-key" aria-hidden="true">
        {labels.less}
        {([0, 1, 2, 3, 4, 5] as const).map((level) => <span key={level} style={{ "--_level": `var(--vds-color-chart-scale-${level})` } as CSSProperties} />)}
        {labels.more}
      </div>
      <FloatingTip tip={tip} />
    </div>
  );
}
