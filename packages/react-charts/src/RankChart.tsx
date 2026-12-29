import { createFormatter, seriesLabel, type ChartColor, type ChartSlice } from "@virtari-packages/charts-core";
import { useMemo, useState, type CSSProperties, type ReactNode } from "react";
import { chartColor } from "./color";
import { ChartFrame, type ChartBaseProps } from "./ChartFrame";
import { ChartValue } from "./ChartValue";

export interface RankItem extends ChartSlice {
  /** Drawn before the name, for example an Avatar, Flag or icon. */
  media?: ReactNode;
}

export interface RankChartProps extends Omit<ChartBaseProps, "height"> {
  data: readonly RankItem[];
  /** How many rows to show, largest first. */
  limit?: number;
  /** One color for all rows, unless a row has its own. */
  color?: ChartColor;
  onSelect?: (item: RankItem) => void;
}

const ROW = 44;

/** A ranked list with bars. When values change, rows travel to their new place. */
export function RankChart({ data, limit = 8, color = 1, onSelect, ...frame }: RankChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const [active, setActive] = useState<string | null>(null);
  const ranked = useMemo(() => [...data].sort((a, b) => b.value - a.value).slice(0, limit), [data, limit]);
  const max = ranked[0]?.value || 1;
  /* DOM order stays fixed while places change, so moving rows never lose focus or restart. */
  const place = new Map(ranked.map((item, i) => [item.key, i]));
  const rows = [...ranked].sort((a, b) => a.key.localeCompare(b.key));
  return (
    <ChartFrame
      {...frame}
      height={ranked.length * ROW}
      kind="rank"
      table={{ head: ["", "Σ"], rows: ranked.map((item) => [seriesLabel(item), write(item.value)]) }}
      summary={ranked.map((item, i) => `${i + 1}. ${seriesLabel(item)} ${write(item.value)}`).join(", ")}
    >
      {({ rtl, setActive: report }) => (
        <div className="vds-chart-rank" dir={rtl ? "rtl" : "ltr"} data-vds-dir="" aria-hidden={onSelect ? undefined : true}>
          {rows.map((item) => {
            const rank = place.get(item.key)!;
            const point = (on: boolean) => {
              setActive(on ? item.key : null);
              report(on ? { index: rank, label: seriesLabel(item), value: item.value, row: { ...item } } : null);
            };
            const props = {
              className: "vds-chart-rank-row",
              "data-dim": (active !== null && active !== item.key) || undefined,
              style: { "--_place": rank, "--_share": Math.max(0, item.value / max), "--_series": chartColor(item.color ?? color) } as CSSProperties,
              onPointerEnter: () => point(true),
              onPointerLeave: () => point(false),
            };
            const content = (
              <>
                <span className="vds-chart-rank-bar" aria-hidden="true" />
                {item.media}
                <span className="vds-chart-rank-name vds-bidi">{seriesLabel(item)}</span>
                <ChartValue value={item.value} format={frame.format} locale={frame.locale} />
              </>
            );
            return onSelect ? (
              <button key={item.key} type="button" {...props} onClick={() => onSelect(item)} onFocus={() => point(true)} onBlur={() => point(false)}>{content}</button>
            ) : (
              <div key={item.key} {...props}>{content}</div>
            );
          })}
        </div>
      )}
    </ChartFrame>
  );
}
