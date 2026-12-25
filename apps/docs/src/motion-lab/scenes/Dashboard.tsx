import "@virtari-packages/react-charts/styles";
import { useState } from "react";
import { ChartCard, LineChart } from "@virtari-packages/react-charts";
import { Progress } from "@virtari-packages/react-progress";
import { Tabs, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import { revenue } from "../../data/chartSamples";
import { Scene } from "./Scene";

const money = (value: number) => `$${Math.round(value).toLocaleString("en")}`;
const short = (value: number) => `$${Math.round(value / 1000)}k`;
const GOALS = [["Yearly goal", 84], ["Renewals", 92], ["New teams", 61]] as const;

/** A sales moment: one chart to drag across, and three goals beside it. */
export function Dashboard() {
  const [period, setPeriod] = useState<"year" | "half">("year");
  return (
    <Scene title="Sales this year" hint="Drag across the chart to compare two months." layout="wide">
      <div className="lab-dash">
        <ChartCard
          className="lab-dash__chart" title="Revenue" value={period === "year" ? 723_200 : 427_700} change={period === "year" ? 0.262 : 0.193} caption="than last year" format={money}
          actions={(
            <Tabs value={period} onValueChange={(next) => setPeriod(next as "year" | "half")}>
              <TabsList variant="segmented" aria-label="Period">
                <TabsTrigger value="year">Year</TabsTrigger>
                <TabsTrigger value="half">6 months</TabsTrigger>
              </TabsList>
            </Tabs>
          )}
        >
          <LineChart
            data={revenue[period]} x="month" format={short} fill measure height={300}
            series={[{ key: "revenue", label: "This year" }, { key: "previous", label: "Last year", color: "neutral", dashed: true }]}
          />
        </ChartCard>
        <ul className="lab-dash__goals">
          {GOALS.map(([name, value]) => (
            <li key={name}>
              <span>{name}</span>
              <strong>{value}%</strong>
              <Progress value={value} aria-label={name} />
            </li>
          ))}
        </ul>
      </div>
    </Scene>
  );
}
