import { createFormatter, seriesLabel, type ChartColor, type ChartSlice } from "@virtari-packages/native-charts-core";
import { directionProps } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { Text } from "@virtari-packages/native-text";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { useEffect, useMemo, useState, type ReactNode } from "react";
import { View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { ChartFrame, type ChartBaseProps, type FrameState } from "./ChartFrame";
import { CHART, chartColor, useChartStyles } from "./Charts.tokens";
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

/** A ranked list with bars. When values change, rows travel to their new place. */
export function RankChart({ data, limit = 8, color = 1, onSelect, ...frame }: RankChartProps) {
  const write = useMemo(() => createFormatter(frame.format, frame.locale), [frame.format, frame.locale]);
  const [active, setActive] = useState<string | null>(null);
  const ranked = useMemo(() => [...data].sort((a, b) => b.value - a.value).slice(0, limit), [data, limit]);
  const max = ranked[0]?.value || 1;
  const summary = ranked.map((item, i) => `${i + 1}. ${seriesLabel(item)} ${write(item.value)}`).join(", ");
  return (
    <ChartFrame
      {...frame} height={ranked.length * CHART.rankRow} kind="rank"
      table={{ head: ["", "Σ"], rows: ranked.map((item) => [seriesLabel(item), write(item.value)]) }} summary={summary}
    >
      {(state) => {
        const direction = state.rtl ? "rtl" : "ltr";
        const point = (item: RankItem | null, rank = 0) => {
          setActive(item?.key ?? null);
          state.setActive(item && { index: rank, label: seriesLabel(item), value: item.value, row: { ...item } });
        };
        /* Rows stay mounted in rank order for a screen reader. Their key carries the motion. */
        return (
          <View
            accessible={!onSelect} accessibilityRole={onSelect ? "list" : "image"} accessibilityLabel={onSelect ? undefined : state.description}
            style={{ height: state.height, direction }} {...directionProps(direction)}
          >
            {ranked.map((item, rank) => (
              <RankRow
                key={item.key} item={item} rank={rank} share={Math.max(0, item.value / max) || 0} color={chartColor(state.theme, item.color ?? color)} state={state}
                on={active === item.key} dim={active !== null && active !== item.key} words={`${rank + 1}. ${seriesLabel(item)}, ${write(item.value)}`}
                format={frame.format} locale={frame.locale} onPoint={(on) => point(on ? item : null, rank)} onSelect={onSelect && (() => onSelect(item))}
              />
            ))}
          </View>
        );
      }}
    </ChartFrame>
  );
}

interface RankRowProps extends Pick<ChartBaseProps, "format" | "locale"> {
  item: RankItem; rank: number; share: number; color: string; state: FrameState; on: boolean; dim: boolean; words: string;
  onPoint: (on: boolean) => void; onSelect?: () => void;
}

function RankRow({ item, rank, share, color, state, on, dim, words, format, locale, onPoint, onSelect }: RankRowProps) {
  const styles = useChartStyles();
  const { theme, reduced, rtl } = state;
  const place = useSharedValue(rank);
  const length = useSharedValue(reduced ? share : 0);
  const seen = useSharedValue(1);
  const lit = useSharedValue(0.2);
  useEffect(() => { place.value = springTo(rank, "bud", reduced); }, [place, rank, reduced]);
  useEffect(() => { length.value = springTo(share, "settle", reduced); }, [length, share, reduced]);
  useEffect(() => { seen.value = fadeTo(dim ? 0.55 : 1, "normal"); }, [dim, seen]);
  useEffect(() => { lit.value = fadeTo(on ? 0.32 : 0.2, "normal"); }, [on, lit]);
  const row = useAnimatedStyle(() => ({ opacity: seen.value, transform: [{ translateY: place.value * CHART.rankRow }] }));
  /* The bar slides out of a clipped lane, so its round end keeps its shape at any length. */
  const bar = useAnimatedStyle(() => ({ opacity: lit.value, transform: [{ translateX: `${(rtl ? 1 : -1) * (1 - Math.max(0, length.value)) * 100}%` }] }));
  return (
    <Animated.View style={[{ position: "absolute", start: 0, end: 0, top: 0, height: CHART.rankRow }, row]}>
      <Pressable
        accessible={!!onSelect} accessibilityRole={onSelect ? "button" : undefined} accessibilityLabel={onSelect ? words : undefined} scale={onSelect ? "wide" : "none"}
        onPress={onSelect} onPressIn={() => onPoint(true)} onPressOut={() => onPoint(false)} style={styles.rankRow}
      >
        <View style={[styles.rankLane, { borderRadius: theme.radius.control }]}>
          <Animated.View style={[{ flex: 1, borderRadius: theme.radius.control, backgroundColor: color }, bar]} />
        </View>
        {item.media}
        <Text numberOfLines={1} style={styles.rankName}>{seriesLabel(item)}</Text>
        <ChartValue value={item.value} format={format} locale={locale} />
      </Pressable>
    </Animated.View>
  );
}
