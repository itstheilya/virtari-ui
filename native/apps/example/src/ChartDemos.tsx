import { BarChart, ChartCard, LineChart, AreaChart } from "@virtari-packages/native-charts";
import * as sample from "./chartSamples";
const shortMoney = { currency: "USD", notation: "compact", maximumFractionDigits: 1 } as const;
export default function ChartDemos() {
  return <>
    <ChartCard title="Revenue" value={723200} change={0.262} caption="vs. last year" format={{currency:"USD",maximumFractionDigits:0}}>
      <LineChart data={sample.revenue.year} x="month" format={shortMoney} fill measure height={280} series={[{ key: "revenue", label: "This year" }, { key: "previous", label: "Last year", color: "neutral", dashed: true }]} />
    </ChartCard>
    <ChartCard title="Area"><AreaChart data={sample.channels} x="month" layout="stacked" series={[{ key: "search", label: "Search" }, { key: "social", label: "Social" }, { key: "email", label: "Email" }, { key: "direct", label: "Direct" }]} /></ChartCard>
    <ChartCard title="Bars"><BarChart data={sample.plans} x="day" layout="stacked" series={[{ key: "free", label: "Free" }, { key: "pro", label: "Pro" }, { key: "team", label: "Team" }]} /></ChartCard>
    <ChartCard title="Horizontal"><BarChart data={sample.countries} x="country" orientation="horizontal" track format="compact" series={[{ key: "orders", label: "Orders" }]} /></ChartCard>
  </>;
}
