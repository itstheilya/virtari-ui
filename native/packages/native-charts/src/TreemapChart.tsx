import { CHART_MARKS, createFormatter, seriesLabel, type ChartSlice } from "@virtari-packages/native-charts-core";
import { fadeTo } from "@virtari-packages/native-utils";
import { hierarchy, treemap, treemapSquarify } from "d3-hierarchy";
import { useEffect, useMemo } from "react";
import { Text } from "react-native";
import Animated, { useAnimatedStyle, useDerivedValue, useSharedValue } from "react-native-reanimated";
import { RoundedRect } from "react-native-skia";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { MarkTip } from "./ChartTooltip";
import { chartColor, chartSurface, useChartStyles } from "./Charts.tokens";
import { inkOn, mixColors } from "./color";
import { MarkPlot, useMark } from "./MarkPlot";
import { entrance, morphed, useFadedColor, useMorph, type Morph } from "./motion";

export interface TreemapChartProps extends ChartBaseProps {
  data: readonly ChartSlice[];
  /** "scale" shades one hue by value. "categorical" uses the color of each item. */
  coloring?: "scale" | "categorical";
  onSelect?: (item: ChartSlice, index: number) => void;
}

const GAP = 3;
/** Smallest tile that carries its name, and the height that fits the value under it. */
const ROOM = { width: 64, name: 36, value: 52 } as const;

interface Tile { x: number; y: number; width: number; height: number }

export function tilesOf(data: readonly ChartSlice[], width: number, height: number, rtl: boolean): Tile[] {
  type Item = { index: number; value: number; children?: Item[] };
  const items: Item[] = data.map((item, index) => ({ index, value: Math.max(0, item.value) || 0 }));
  const root = hierarchy<Item>({ index: -1, value: 0, children: items }).sum((item) => (item.index < 0 ? 0 : item.value)).sort((a, b) => (b.value ?? 0) - (a.value ?? 0));
  const tiles: Tile[] = data.map(() => ({ x: 0, y: 0, width: 0, height: 0 }));
  for (const leaf of treemap<Item>().tile(treemapSquarify.ratio(1.5)).size([width + GAP, height + GAP])(root).leaves()) {
    if (leaf.data.index < 0) continue;
    const size = { width: Math.max(0, leaf.x1 - leaf.x0 - GAP), height: Math.max(0, leaf.y1 - leaf.y0 - GAP) };
    tiles[leaf.data.index] = { x: rtl ? width - leaf.x0 - size.width : leaf.x0, y: leaf.y0, ...size };
  }
  return tiles;
}

/** Parts of a whole when there are too many for a donut. */
export function TreemapChart({ data, coloring = "scale", onSelect, ...frame }: TreemapChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const percent = useMemo(() => createFormatter("percent", frame.locale), [frame.locale]);
  const total = data.reduce((sum, item) => sum + item.value, 0) || 1;
  const rows = data.map((item) => [seriesLabel(item), write(item.value), percent(item.value / total)]);
  return (
    <ChartFrame {...frame} kind="treemap" table={{ head: ["", "Σ", "%"], rows }} summary={rows.map((row) => row.join(" ")).join(", ")}>
      {(state) => <TreemapPlot data={data} coloring={coloring} percent={(value) => percent(value / total)} state={state} onSelect={onSelect} />}
    </ChartFrame>
  );
}

function TreemapPlot({ data, coloring, percent, state, onSelect }: {
  data: readonly ChartSlice[]; coloring: "scale" | "categorical"; percent: (value: number) => string; state: FrameState; onSelect?: TreemapChartProps["onSelect"];
}) {
  const { theme, height, rtl } = state;
  const max = Math.max(...data.map((item) => item.value || 0), 1);
  const base = chartColor(theme, 1);
  const surface = chartSurface(theme);
  const { active, onActive } = useMark(state, (i) => {
    const item = data[i];
    return item ? { label: seriesLabel(item), value: item.value, row: { ...item } } : null;
  });
  const fills = useMemo(
    () => data.map((item, i) => (coloring === "categorical" ? chartColor(theme, item.color, i) : mixColors(base, surface, Math.round(22 + 78 * Math.sqrt(Math.max(0, item.value || 0) / max)) / 100))),
    [data, coloring, theme, base, surface, max],
  );
  const item = active === null ? undefined : data[active];
  return (
    <MarkPlot
      state={state} height={height} count={data.length} active={active} onActive={onActive}
      words={item && [seriesLabel(item), state.format(item.value), percent(item.value)].join(", ")}
      onPress={onSelect && ((i) => { const picked = data[i]; if (picked) onSelect(picked, i); })}
      hit={(x, y, width) => {
        const found = tilesOf(data, width, height, rtl).findIndex((t) => t.width > 0 && x >= t.x - GAP / 2 && x <= t.x + t.width + GAP / 2 && y >= t.y - GAP / 2 && y <= t.y + t.height + GAP / 2);
        return found < 0 ? null : found;
      }}
      overlay={(width) => {
        const tiles = tilesOf(data, width, height, rtl);
        const tile = active === null ? undefined : tiles[active];
        return (
          <>
            <TileTexts data={data} tiles={tiles} fills={fills} active={active} state={state} />
            <MarkTip
              tip={item && tile ? { x: tile.x + tile.width / 2, y: tile.y + 8, title: seriesLabel(item), rows: [{ key: "v", label: percent(item.value), value: state.format(item.value), color: fills[active!] }] } : null}
              width={width} reduced={state.reduced}
            />
          </>
        );
      }}
    >
      {(width) => <Tiles tiles={tilesOf(data, width, height, rtl)} keys={data.map((d) => d.key)} fills={fills} active={active} />}
    </MarkPlot>
  );
}

const channelsOf = (tiles: readonly Tile[]) => [tiles.map((t) => t.x), tiles.map((t) => t.y), tiles.map((t) => t.width), tiles.map((t) => t.height)];

function Tiles({ tiles, keys, fills, active }: { tiles: readonly Tile[]; keys: readonly string[]; fills: readonly string[]; active: number | null }) {
  const morph = useMorph(channelsOf(tiles), { duration: 200 });
  return keys.map((key, i) => <TileMark key={key} morph={morph} index={i} fill={fills[i]!} dim={active !== null && active !== i} />);
}

function TileMark({ morph, index, fill, dim }: { morph: Morph; index: number; fill: string; dim: boolean }) {
  const seen = useSharedValue(1);
  useEffect(() => { seen.value = fadeTo(dim ? CHART_MARKS.dim : 1, "normal"); }, [dim, seen]);
  const box = useDerivedValue(() => {
    const [xs, ys, ws, hs] = morphed(morph);
    const width = Math.max(0, ws![index] ?? 0);
    const height = Math.max(0, hs![index] ?? 0);
    const r = Math.min(8, width / 4, height / 4);
    return { rect: { x: xs![index] ?? 0, y: ys![index] ?? 0, width, height }, rx: r, ry: r };
  });
  const opacity = useDerivedValue(() => seen.value * entrance(morph));
  const color = useFadedColor(fill);
  return <RoundedRect rect={box} color={color} opacity={opacity} />;
}

function TileTexts({ data, tiles, fills, active, state }: { data: readonly ChartSlice[]; tiles: readonly Tile[]; fills: readonly string[]; active: number | null; state: FrameState }) {
  const morph = useMorph(channelsOf(tiles), { duration: 200 });
  return data.map((item, i) => (
    tiles[i]!.width > ROOM.width && tiles[i]!.height > ROOM.name
      ? <TileText key={item.key} morph={morph} index={i} name={seriesLabel(item)} value={tiles[i]!.height > ROOM.value ? state.format(item.value) : undefined} ink={inkOn(fills[i]!)} dim={active !== null && active !== i} rtl={state.rtl} />
      : null
  ));
}

function TileText({ morph, index, name, value, ink, dim, rtl }: { morph: Morph; index: number; name: string; value?: string; ink: string; dim: boolean; rtl: boolean }) {
  const styles = useChartStyles();
  const style = useAnimatedStyle(() => {
    const [xs, ys, ws, hs] = morphed(morph);
    return { opacity: entrance(morph), width: Math.max(0, ws![index] ?? 0), height: Math.max(0, hs![index] ?? 0), transform: [{ translateX: xs![index] ?? 0 }, { translateY: ys![index] ?? 0 }] };
  });
  const words = { color: ink, opacity: dim ? 0.5 : 1 };
  return (
    <Animated.View style={[styles.tileText, { position: "absolute", left: 0, top: 0, overflow: "hidden", alignItems: rtl ? "flex-end" : "flex-start" }, style]}>
      <Text numberOfLines={1} style={[styles.tileName, words]}>{name}</Text>
      {value === undefined ? null : <Text numberOfLines={1} style={[styles.tileValue, words]}>{value}</Text>}
    </Animated.View>
  );
}
