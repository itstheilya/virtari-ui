import { createRoot } from "react-dom/client";
import "../src/styles/global.css";
import { CHART_DEMOS } from "../src/components/ChartGallery";
import { ChartCard, DonutChart, FunnelChart, GaugeChart, RingChart } from "@virtari-packages/react-charts";

/* ?theme=dark&surface=glass&dir=rtl&only=line,area
   &stress adds charts with huge values in the default format; nothing may leave its card. */
const params = new URLSearchParams(location.search);
const root = document.documentElement;
root.dataset.theme = params.get("theme") ?? "light";
root.dir = params.get("dir") ?? "ltr";
if (params.has("surface")) root.dataset.surfaceStyle = params.get("surface")!;
document.body.style.background = "var(--vds-canvas-bg)";
const only = params.get("only")?.split(",");

const huge = [
  { key: "a", label: "Visitors from every campaign", value: 123456789012.35 },
  { key: "b", label: "Signed up", value: 98765432101.5 },
  { key: "c", label: "Paid", value: 12345678901.25 },
  { key: "d", label: "Renewed", value: 1234567890.75 },
];

createRoot(document.getElementById("root")!).render(
  <main className="docs-chart-grid" style={{ padding: "var(--vds-space-4)" }}>
    {CHART_DEMOS.filter((demo) => !only || only.includes(demo.id)).map((demo) => (
      <div key={demo.id} id={demo.id} data-wide={demo.wide || undefined}>{demo.render()}</div>
    ))}
    {params.has("stress") && <>
      <div id="stress-donut"><ChartCard title="Huge donut"><DonutChart data={huge} caption="A caption that is long enough to wrap" /></ChartCard></div>
      <div id="stress-ring"><ChartCard title="Huge rings"><RingChart data={huge} max={2e11} caption="Of the goal" /></ChartCard></div>
      <div id="stress-gauge"><ChartCard title="Huge gauge"><GaugeChart value={huge[0].value} max={2e11} caption="Of the goal" /></ChartCard></div>
      <div id="stress-funnel" data-wide><ChartCard title="Huge funnel"><FunnelChart data={huge} /></ChartCard></div>
    </>}
  </main>,
);
