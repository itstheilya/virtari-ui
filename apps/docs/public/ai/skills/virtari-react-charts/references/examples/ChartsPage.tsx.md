# Original documentation page

Source ID: `apps/docs/src/pages/ChartsPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import { CodeBlock as VirtariCodeBlock } from "@virtari-packages/react-code";
import { CHART_DEMOS } from "../components/ChartGallery";
import { Section } from "../components";
import { PreviewPage } from "../components/Section";

export function ChartsPage() {
  return (
    <>
      {/* The cards are the frames, so the section draws none. */}
      <PreviewPage.Provider value={null}>
        <Section
          title="All charts"
          description="Point at a mark, use the arrow keys, or press a legend item to hide a series. The table button in each card shows the same data as text."
        >
          <div className="docs-chart-grid">
            {CHART_DEMOS.map((demo) => (
              <div key={demo.id} id={`chart-${demo.id}`} data-wide={demo.wide || undefined}>{demo.render()}</div>
            ))}
          </div>
        </Section>
      </PreviewPage.Provider>

      <Section title="Usage" description="Pass rows and name the fields to draw. Colors, legend, tooltip, table and motion come with the chart.">
        <VirtariCodeBlock
          language="tsx"
          code={`import { ChartCard, LineChart } from "@virtari-packages/react-charts";
import "@virtari-packages/react-charts/styles";

const rows = [
  { month: "Jan", revenue: 42100, previous: 36400 },
  { month: "Feb", revenue: 45800, previous: 38100 },
];

<ChartCard title="Revenue" value={87900} change={0.18} format={{ currency: "USD" }}>
  <LineChart
    data={rows}
    x="month"
    series={[
      { key: "revenue", label: "This year" },
      { key: "previous", label: "Last year", color: "neutral", dashed: true },
    ]}
    format={{ currency: "USD", notation: "compact" }}
    measure
  />
</ChartCard>`}
        />
      </Section>
    </>
  );
}

```
