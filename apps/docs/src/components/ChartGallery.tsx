import "@virtari-packages/react-charts/styles";
import {
  AreaChart, BarChart, CandlestickChart, ChartCard, DonutChart, FunnelChart, GaugeChart, HeatmapChart, LineChart, LiveChart,
  RadarChart, RangeChart, RankChart, RingChart, SankeyChart, ScatterChart, Sparkline, StatusChart, TreemapChart, WaterfallChart,
  ChartDelta, ChartValue, type BarVariant, type ChartRow,
} from "@virtari-packages/react-charts";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { Cluster } from "@virtari-packages/react-layout";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { useEffect, useState, type ReactNode } from "react";
import * as sample from "../data/chartSamples";

const money = { currency: "USD", maximumFractionDigits: 0 } as const;
const shortMoney = { currency: "USD", notation: "compact", maximumFractionDigits: 1 } as const;

function Switcher<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly (readonly [T, string])[]; onChange: (value: T) => void }) {
  return (
    <SegmentedControl size="sm" aria-label={label} value={value} onValueChange={(next) => next && onChange(next as T)}>
      {options.map(([key, text]) => <SegmentedControlItem key={key} value={key}>{text}</SegmentedControlItem>)}
    </SegmentedControl>
  );
}

function RevenueDemo() {
  const [period, setPeriod] = useState<"year" | "half">("year");
  return (
    <ChartCard
      title="Revenue" description="Drag across the plot to compare two months." value={period === "year" ? 723_200 : 427_700} change={period === "year" ? 0.262 : 0.193} caption="vs. last year"
      format={money} actions={<Switcher label="Period" value={period} onChange={setPeriod} options={[["year", "12M"], ["half", "6M"]]} />}
    >
      <LineChart
        data={sample.revenue[period]} x="month" format={shortMoney} fill measure height={280}
        series={[{ key: "revenue", label: "This year" }, { key: "previous", label: "Last year", color: "neutral", dashed: true }]}
      />
    </ChartCard>
  );
}

function ForecastDemo() {
  return (
    <ChartCard title="Active users" description="Dashed months are expected." value={2230} change={0.042} caption="August">
      <LineChart data={sample.forecast} x="month" series={[{ key: "users", label: "Users" }]} forecast={{ from: "Aug", low: "low", high: "high", label: "Forecast" }} goal={{ value: 2800, label: "Goal" }} format="compact" />
    </ChartCard>
  );
}

function ChannelsDemo() {
  const [layout, setLayout] = useState<"stacked" | "share">("stacked");
  return (
    <ChartCard title="Visits by channel" value={842_000} change={0.18} format="compact" activeValue={(point) => point.value * 1000} actions={<Switcher label="Layout" value={layout} onChange={setLayout} options={[["stacked", "Total"], ["share", "Share"]]} />}>
      <AreaChart
        data={sample.channels} x="month" layout={layout} height={280} format={(value) => `${value}K`}
        series={[{ key: "search", label: "Search" }, { key: "social", label: "Social" }, { key: "email", label: "Email" }, { key: "direct", label: "Direct" }]}
      />
    </ChartCard>
  );
}

function BarsDemo() {
  const [layout, setLayout] = useState<"stacked" | "grouped">("stacked");
  return (
    <ChartCard title="New accounts" value={1_728} change={0.071} caption="This week" actions={<Switcher label="Layout" value={layout} onChange={setLayout} options={[["stacked", "Stacked"], ["grouped", "Grouped"]]} />}>
      <BarChart data={sample.plans} x="day" layout={layout} series={[{ key: "free", label: "Free" }, { key: "pro", label: "Pro" }, { key: "team", label: "Team" }]} />
    </ChartCard>
  );
}

function VariantsDemo() {
  const [variant, setVariant] = useState<BarVariant>("blocks");
  return (
    <ChartCard title="Bar looks" actions={<Switcher label="Look" value={variant} onChange={setVariant} options={[["blocks", "Blocks"], ["dots", "Dots"], ["gradient", "Fade"], ["soft", "Soft"]]} />}>
      <BarChart data={sample.plans} x="day" variant={variant} series={[{ key: "free", label: "Accounts" }]} />
    </ChartCard>
  );
}

function LiveDemo() {
  const [rows, setRows] = useState<ChartRow[]>(() => Array.from({ length: 32 }, (_, i) => reading(i)));
  useEffect(() => {
    const timer = window.setInterval(() => setRows((r) => [...r.slice(-60), reading(Number(r[r.length - 1]!.tick) + 1)]), 1200);
    return () => window.clearInterval(timer);
  }, []);
  return (
    <ChartCard title="Requests per second" description="Scrolls as data arrives. Hold the pointer over it to read." tableToggle={false}>
      <LiveChart data={rows} x="tick" interval={1200} series={[{ key: "ok", label: "Served" }, { key: "cached", label: "Cached" }]} formatLabel={(tick) => `${tick}s`} domain={[0, 200]} />
    </ChartCard>
  );
}
const reading = (tick: number): ChartRow => ({
  tick,
  ok: Math.round(118 + Math.sin(tick / 4) * 34 + Math.sin(tick * 1.9) * 12),
  cached: Math.round(58 + Math.cos(tick / 5) * 18 + Math.sin(tick * 2.3) * 7),
});

function RankDemo() {
  const [round, setRound] = useState(0);
  const names = ["Design", "Mobile", "Platform", "Growth", "Support"];
  const values = [[420, 380, 310, 260, 190], [350, 470, 290, 390, 240], [510, 430, 480, 320, 350]][round % 3]!;
  return (
    <ChartCard title="Tasks closed by team" actions={<Button size="sm" variant="outline" onClick={() => setRound(round + 1)}>Next week</Button>}>
      <RankChart data={names.map((label, i) => ({ key: label, label, value: values[i]! }))} />
    </ChartCard>
  );
}

function GaugeDemo() {
  const [score, setScore] = useState(72);
  return (
    <ChartCard title="Performance score" actions={<Button size="sm" variant="outline" onClick={() => setScore(score > 80 ? 34 : score < 50 ? 72 : 93)}>Run again</Button>}>
      <Cluster gap="md" justify="center" className="docs-chart-pair">
        <GaugeChart value={score} zones={[{ to: 49, label: "Poor", color: "negative" }, { to: 89, label: "Needs work", color: 6 }, { to: 100, label: "Good", color: "positive" }]} />
        <GaugeChart label="Storage used" value={score} variant="ticks" format={(value) => `${value}%`} caption="Storage used" />
      </Cluster>
    </ChartCard>
  );
}

function FlowDemo() {
  return (
    <ChartCard title="Where the money goes">
      <SankeyChart nodes={sample.flow.nodes} links={sample.flow.links} format={(value) => `$${value}K`} />
    </ChartCard>
  );
}

function SparkDemo() {
  const tiles = [
    { label: "Sessions", value: 18_420, change: 0.12, values: [8, 9, 11, 10, 13, 12, 15, 17, 16, 19], variant: "area" as const },
    { label: "Orders", value: 1_294, change: 0.04, values: [5, 7, 6, 8, 7, 9, 8, 10, 9, 11], variant: "bars" as const, color: 2 as const },
    { label: "Refund rate", value: 0.021, change: -0.18, values: [9, 8, 9, 7, 7, 6, 6, 5, 5, 4], variant: "line" as const, color: 4 as const, lowerIsBetter: true, format: "percent" as const },
  ];
  return (
    <div className="docs-chart-tiles">
      {tiles.map((tile) => (
        <Card key={tile.label}>
          <CardHeader><CardTitle>{tile.label}</CardTitle></CardHeader>
          <CardContent>
            <div className="vds-chart-headline">
              <ChartValue value={tile.value} format={tile.format} />
              <ChartDelta change={tile.change} lowerIsBetter={tile.lowerIsBetter} />
            </div>
            <Sparkline label={tile.label} values={tile.values} variant={tile.variant} color={tile.color} height={44} />
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

export interface ChartDemo {
  id: string;
  title: string;
  /** Takes the full row in a two-column layout. */
  wide?: boolean;
  render: () => ReactNode;
}

/** Every chart in the pack with sample data, for the docs page and the landing page. */
export const CHART_DEMOS: readonly ChartDemo[] = [
  { id: "line", title: "Line", wide: true, render: () => <RevenueDemo /> },
  { id: "forecast", title: "Forecast", render: () => <ForecastDemo /> },
  { id: "area", title: "Area", render: () => <ChannelsDemo /> },
  { id: "bar", title: "Bar", render: () => <BarsDemo /> },
  { id: "bar-looks", title: "Bar looks", render: () => <VariantsDemo /> },
  {
    id: "combo", title: "Bars and line",
    render: () => (
      <ChartCard title="Revenue and target">
        <BarChart data={sample.revenue.half} x="month" format={shortMoney} series={[{ key: "revenue", label: "Revenue" }]} lines={[{ key: "previous", label: "Target", color: 3 }]} />
      </ChartCard>
    ),
  },
  {
    id: "bar-horizontal", title: "Horizontal bars",
    render: () => (
      <ChartCard title="Orders by country">
        <BarChart data={sample.countries} x="country" orientation="horizontal" track format="compact" series={[{ key: "orders", label: "Orders" }]} />
      </ChartCard>
    ),
  },
  { id: "bar-negative", title: "Gains and losses", render: () => <ChartCard title="Profit by quarter"><BarChart data={sample.profit} x="at" format={{ currency: "USD", maximumFractionDigits: 0 }} series={[{ key: "profit", label: "Profit" }]} /></ChartCard> },
  { id: "live", title: "Live", render: () => <LiveDemo /> },
  { id: "range", title: "Range", wide: true, render: () => <ChartCard title="API latency"><RangeChart data={sample.latency} x="hour" low="p10" middle="p50" high="p95" labels={{ low: "p10", middle: "Median", high: "p95" }} goal={{ value: 200, label: "Limit" }} format={(v) => `${v} ms`} color={5} /></ChartCard> },
  { id: "waterfall", title: "Waterfall", render: () => <ChartCard title="Cash this month"><WaterfallChart data={sample.cash} x="step" y="change" format={shortMoney} /></ChartCard> },
  { id: "candlestick", title: "Candlestick", render: () => <ChartCard title="Share price" value={Number(sample.candles[27]!.close)} change={0.031} format={{ currency: "USD" }}><CandlestickChart data={sample.candles} x="day" format={{ currency: "USD", maximumFractionDigits: 0 }} /></ChartCard> },
  {
    id: "scatter", title: "Scatter",
    render: () => (
      <ChartCard title="Return by cost">
        <ScatterChart
          data={sample.campaigns} x="cost" y="return" size="reach" name="name" group="type" labels={{ x: "Cost", y: "Return", size: "Reach" }} formatX={money} formatSize="compact" format={(v) => `${v}×`}
          series={[{ key: "search", label: "Search" }, { key: "social", label: "Social" }, { key: "video", label: "Video" }]}
        />
      </ChartCard>
    ),
  },
  { id: "donut", title: "Donut", render: () => <ChartCard title="Budget"><DonutChart data={sample.budget} caption="Per month" format={money} /></ChartCard> },
  { id: "donut-half", title: "Half donut", render: () => <ChartCard title="Budget, half"><DonutChart half data={sample.budget} caption="Per month" format={shortMoney} height={200} /></ChartCard> },
  { id: "ring", title: "Rings", render: () => <ChartCard title="Goals today"><RingChart data={sample.goals} format={(v) => `${v}%`} /></ChartCard> },
  { id: "radar", title: "Radar", render: () => <ChartCard title="Team review"><RadarChart data={sample.skills} axis="skill" max={100} series={[{ key: "now", label: "This quarter" }, { key: "before", label: "Last quarter" }]} /></ChartCard> },
  { id: "gauge", title: "Gauge", wide: true, render: () => <GaugeDemo /> },
  { id: "funnel", title: "Funnel", wide: true, render: () => <ChartCard title="From visit to customer"><FunnelChart data={sample.funnel} /></ChartCard> },
  { id: "sankey", title: "Sankey", wide: true, render: () => <FlowDemo /> },
  { id: "treemap", title: "Treemap", render: () => <ChartCard title="Storage"><TreemapChart data={sample.storage} format={(v) => `${v} GB`} height={300} /></ChartCard> },
  { id: "rank", title: "Ranking", render: () => <RankDemo /> },
  { id: "heatmap", title: "Heatmap", render: () => <ChartCard title="Busy hours"><HeatmapChart {...sample.visits} describeCell={(c) => `${c.row} ${c.column}:00`} /></ChartCard> },
  { id: "heatmap-dot", title: "Dot heatmap", render: () => <ChartCard title="Busy hours, dots"><HeatmapChart {...sample.visits} variant="dot" describeCell={(c) => `${c.row} ${c.column}:00`} /></ChartCard> },
  { id: "calendar", title: "Activity calendar", wide: true, render: () => <ChartCard title="Contributions"><HeatmapChart {...sample.calendar} describeCell={(c) => `${c.row}, week of ${c.column}`} /></ChartCard> },
  { id: "status", title: "Status", wide: true, render: () => <ChartCard title="Payments API"><StatusChart data={sample.uptime} start="60 days ago" end="Today" /></ChartCard> },
  { id: "sparkline", title: "Sparkline", wide: true, render: () => <SparkDemo /> },
];
