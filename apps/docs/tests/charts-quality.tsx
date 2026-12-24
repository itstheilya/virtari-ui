import { createRoot } from "react-dom/client";
import "../src/styles/global.css";
import { CHART_DEMOS } from "../src/components/ChartGallery";

/* ?theme=dark&surface=glass&dir=rtl&only=line,area */
const params = new URLSearchParams(location.search);
const root = document.documentElement;
root.dataset.theme = params.get("theme") ?? "light";
root.dir = params.get("dir") ?? "ltr";
if (params.has("surface")) root.dataset.surfaceStyle = params.get("surface")!;
document.body.style.background = "var(--vds-canvas-bg)";
const only = params.get("only")?.split(",");

createRoot(document.getElementById("root")!).render(
  <main className="docs-chart-grid" style={{ padding: "var(--vds-space-4)" }}>
    {CHART_DEMOS.filter((demo) => !only || only.includes(demo.id)).map((demo) => (
      <div key={demo.id} id={demo.id} data-wide={demo.wide || undefined}>{demo.render()}</div>
    ))}
  </main>,
);
