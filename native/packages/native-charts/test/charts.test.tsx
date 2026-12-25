/** @jest-environment react-native-skia/jestEnv.js */
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Text } from "react-native";
import {
  AreaChart, BarChart, CandlestickChart, ChartCard, DonutChart, FunnelChart, GaugeChart, HeatmapChart, LineChart, LiveChart, RadarChart, RangeChart,
  RankChart, RingChart, SankeyChart, ScatterChart, Sparkline, StatusChart, TreemapChart, WaterfallChart,
} from "../src";

const rows = [{ m: "Jan", a: 10, b: 4 }, { m: "Feb", a: 20, b: 8 }, { m: "Mar", a: 15, b: 6 }];
const series = [{ key: "a", label: "Sales" }, { key: "b", label: "Costs" }];
const slices = [{ key: "x", label: "Rent", value: 60 }, { key: "y", label: "Food", value: 40 }];

/** Gives every measured view a phone width, as the first layout pass does. */
async function layout(width = 340) {
  type Node = { props: Record<string, unknown>; children: unknown[] };
  const visit = (node: unknown, found: Node[] = []): Node[] => {
    if (!node || typeof node === "string") return found;
    const host = node as Node;
    if (host.props?.onLayout) found.push(host);
    for (const child of host.children ?? []) visit(child, found);
    return found;
  };
  for (const node of visit(screen.root)) await act(async () => (node.props.onLayout as (e: unknown) => void)({ nativeEvent: { layout: { x: 0, y: 0, width, height: 260 } } }));
}
const adjust = (name: "increment" | "decrement") => fireEvent(screen.getByRole("adjustable"), "accessibilityAction", { nativeEvent: { actionName: name } });

test("a screen reader hears the whole chart and walks through its points", async () => {
  const onActiveChange = jest.fn();
  await render(<DonutChart label="Budget" data={slices} onActiveChange={onActiveChange} />);
  await layout();
  const plot = screen.getByRole("adjustable");
  expect(plot.props.accessibilityLabel).toBe("Budget. Rent 60 (60%), Food 40 (40%)");
  await adjust("increment");
  expect(onActiveChange).toHaveBeenLastCalledWith(expect.objectContaining({ index: 0, label: "Rent", value: 60 }));
  expect(screen.getByRole("adjustable").props.accessibilityValue).toEqual({ text: "Rent, 60, 60%" });
  await adjust("increment");
  await adjust("increment");
  expect(onActiveChange).toHaveBeenLastCalledWith(expect.objectContaining({ index: 1 }));
});

test("the legend hides a series, keeps the last one and isolates on a long press", async () => {
  await render(<LineChart data={rows} x="m" series={series} />);
  await layout();
  const key = (name: string) => screen.getByRole("button", { name });
  await fireEvent.press(key("Costs"));
  expect(key("Costs").props.accessibilityState ?? {}).toMatchObject({ selected: false });
  await fireEvent.press(key("Sales"));
  expect(key("Sales").props.accessibilityState).toMatchObject({ selected: true });
  await fireEvent(key("Costs"), "longPress");
  expect(key("Costs").props.accessibilityState).toMatchObject({ selected: true });
  expect(key("Sales").props.accessibilityState).toMatchObject({ selected: false });
});

test("a card names its chart, follows the active mark and shows the numbers as a table", async () => {
  await render(<ChartCard title="Budget" value={100} caption="Per month"><DonutChart data={slices} /></ChartCard>);
  await layout();
  expect(screen.getByRole("adjustable").props.accessibilityLabel).toMatch(/^Budget\./);
  await adjust("increment");
  expect(screen.queryByText("Per month")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Show as table" }));
  expect(screen.queryByRole("adjustable")).toBeNull();
  expect(screen.getAllByText("40%").length).toBe(2);
});

test("a live chart can be paused in the app's language", async () => {
  await render(<LiveChart data={rows} x="m" series={series} labels={{ pause: "Pausieren", resume: "Weiter" }} />);
  await fireEvent.press(screen.getByRole("button", { name: "Pausieren" }));
  expect(screen.getByRole("button", { name: "Weiter" })).toBeTruthy();
});

test("ranked rows are sorted, limited and pressable", async () => {
  const onSelect = jest.fn();
  await render(<RankChart limit={2} data={[{ key: "a", label: "Low", value: 1 }, { key: "b", label: "High", value: 9 }, { key: "c", label: "Mid", value: 5 }]} onSelect={onSelect} />);
  expect(screen.getAllByRole("button").map((row) => row.props.accessibilityLabel)).toEqual(["1. High, 9", "2. Mid, 5"]);
  await fireEvent.press(screen.getByRole("button", { name: "2. Mid, 5" }));
  expect(onSelect).toHaveBeenCalledWith(expect.objectContaining({ key: "c" }));
});

const prices = rows.map((r) => ({ d: r.m, open: r.a, close: r.b, high: r.a + 2, low: r.b - 2 }));
const cells = { rows: ["Mon", "Tue"], columns: ["8", "9"], cells: [{ row: "Mon", column: "8", value: 3 }] };
const flow = { nodes: [{ key: "i", label: "In" }, { key: "o", label: "Out" }], links: [{ source: "i", target: "o", value: 5 }] };
const charts = {
  area: <AreaChart data={rows} x="m" series={series} />,
  bar: <BarChart data={rows} x="m" series={series} layout="stacked" />,
  sideways: <BarChart data={rows} x="m" series={series} orientation="horizontal" track />,
  range: <RangeChart data={rows} x="m" low="b" high="a" />,
  waterfall: <WaterfallChart data={rows} x="m" y="a" />,
  candlestick: <CandlestickChart data={prices} x="d" />,
  scatter: <ScatterChart data={rows} x="a" y="b" series={[{ key: "all" }]} />,
  live: <LiveChart data={rows} x="m" series={series} />,
  spark: <Sparkline label="Trend" values={[1, 3, 2]} />,
  ring: <RingChart data={slices} />,
  gauge: <GaugeChart label="Score" value={40} />,
  radar: <RadarChart data={rows} axis="m" series={series} />,
  funnel: <FunnelChart data={slices} />,
  sankey: <SankeyChart {...flow} />,
  treemap: <TreemapChart data={slices} />,
  heatmap: <HeatmapChart {...cells} />,
  status: <StatusChart data={[{ label: "1 Mar", status: "ok" }, { label: "2 Mar", status: "down" }]} />,
};
test.each(Object.entries(charts))("%s draws in both directions, and with no data at all", async (name, chart) => {
  for (const dir of ["ltr", "rtl"] as const) {
    const view = await render(<><Text>ready</Text>{chart}</>, { dir });
    await layout();
    expect(screen.getByText("ready")).toBeTruthy();
    await view.unmount();
  }
  if (name === "gauge") return;
  const { type: Chart, props } = chart as React.ReactElement<Record<string, unknown>>;
  const none = Object.fromEntries(["data", "values", "nodes", "links", "rows", "columns", "cells"].filter((key) => key in props).map((key) => [key, []]));
  const Any = Chart as React.ComponentType<Record<string, unknown>>;
  await render(<><Text>ready</Text><Any {...props} {...none} /></>);
  await layout();
  expect(screen.getByText("ready")).toBeTruthy();
});

test("a chart grows with its own width, and a height that is set stays", async () => {
  const { StyleSheet } = jest.requireActual<typeof import("react-native")>("react-native");
  type Node = { props: Record<string, unknown>; children: unknown[] };
  const heights = () => {
    const found: number[] = [];
    const visit = (node: unknown) => {
      if (!node || typeof node === "string") return;
      const host = node as Node;
      const height = (StyleSheet.flatten(host.props?.style as never) as { height?: number } | undefined)?.height;
      if (host.props?.onLayout && typeof height === "number") found.push(height);
      for (const child of host.children ?? []) visit(child);
    };
    visit(screen.root);
    return found;
  };
  await render(<><LineChart label="Auto" data={rows} x="m" series={series} /><LineChart label="Set" data={rows} x="m" series={series} height={180} /></>);
  await layout(340);
  expect(heights()).toEqual([260, 180]);
  await layout(1200);
  expect(heights()).toEqual([400, 180]);
});

test("a missing value leaves no mark that cannot be drawn or read", async () => {
  const view = await render(<RankChart data={[{ key: "a", label: "Known", value: 4 }, { key: "b", label: "Unknown", value: NaN }]} />);
  expect(JSON.stringify(view.toJSON())).not.toContain("NaN%");
  await view.unmount();
  await render(<HeatmapChart rows={["Mon"]} columns={[]} cells={[]} />);
  await layout();
  await adjust("increment");
  expect(screen.getByRole("adjustable").props.accessibilityValue).toEqual({ text: undefined });
});
