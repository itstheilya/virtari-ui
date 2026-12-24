import { useEffect, type ReactNode } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { ReduceMotion, cancelAnimation, useAnimatedStyle, useSharedValue, withRepeat } from "react-native-reanimated";
import { controlText, ContentStyleContext, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { SpinnerRing } from "@virtari-packages/native-primitives";
import { tableColors } from "@virtari-packages/native-table";
import { Text } from "@virtari-packages/native-text";
import { fadeTo } from "@virtari-packages/native-utils";
import { useDataTableContext } from "./context";
import { SKELETON_ROWS, SKELETON_WIDTHS } from "./DataTable.tokens";

export interface DataTableEmptyProps {
  /** Your own words or picture. Default says that nothing is here, or that nothing matches and offers to clear the filters. */
  children?: ReactNode;
}

export function DataTableEmpty({ children }: DataTableEmptyProps) {
  const theme = useTheme();
  const { table, labels } = useDataTableContext();
  const { globalFilter, columnFilters } = table.getState();
  const narrowed = globalFilter.trim() !== "" || columnFilters.length > 0;
  return (
    <View accessibilityLiveRegion="polite" style={[styles.empty, { padding: theme.space[8], gap: theme.spacing.stackGap }]}>
      <ContentStyleContext.Provider value={{ color: theme.color.textMuted, text: [theme.type("sm"), styles.center] }}>
        {controlText(children ?? (narrowed ? labels.noMatches : labels.empty))}
      </ContentStyleContext.Provider>
      {narrowed ? <Button size="sm" variant="soft" onPress={table.resetFilters}>{labels.clearFilters}</Button> : null}
    </View>
  );
}

/** Breathing placeholder blocks. They hold still when motion is reduced. */
export function Skeleton({ widths, height }: { widths: number[]; height: number }) {
  const theme = useTheme();
  const { table, metrics, labels } = useDataTableContext();
  const reduced = useReducedMotion();
  const breath = useSharedValue(1);
  useEffect(() => {
    if (reduced) { breath.value = 1; return; }
    breath.value = withRepeat(fadeTo(0.45, 800, "fluid"), -1, true, undefined, ReduceMotion.Never);
    return () => cancelAnimation(breath);
  }, [reduced, breath]);
  const style = useAnimatedStyle(() => ({ opacity: breath.value }));
  const rows = table.getIsPaginated() ? Math.min(table.getState().pagination.pageSize, SKELETON_ROWS) : SKELETON_ROWS;
  const colors = tableColors(theme);
  return (
    <View accessible accessibilityRole="progressbar" accessibilityLabel={labels.loading}>
      <Animated.View style={style}>
        {Array.from({ length: rows }, (_, row) => (
          <View key={row} style={[styles.row, { minHeight: height, borderBottomWidth: row < rows - 1 ? 1 : 0, borderColor: colors.divider }]}>
            {widths.map((width, column) => (
              <View key={column} style={{ width, paddingHorizontal: Math.min(metrics.paddingHorizontal, width / 4) }}>
                <View style={{ height: 12, borderRadius: 6, backgroundColor: theme.palette.neutral.a4, width: `${SKELETON_WIDTHS[(row * 2 + column) % SKELETON_WIDTHS.length]! * 100}%` }} />
              </View>
            ))}
          </View>
        ))}
      </Animated.View>
    </View>
  );
}

/** Under the last row while there is more to fetch. A button too, because reaching the end is a gesture not everyone can make. */
export function MoreRows() {
  const theme = useTheme();
  const { hasMore, loadingMore, loadMore, labels } = useDataTableContext();
  if (!hasMore) return null;
  return (
    <View style={[styles.more, { padding: theme.space[2], minHeight: theme.size.xl }]}>
      {loadingMore
        ? <View accessible accessibilityRole="progressbar" accessibilityLabel={labels.loading}><SpinnerRing size={20} color={theme.color.primarySolid} /></View>
        : <Button size="sm" variant="ghost" onPress={loadMore}>{labels.loadMore}</Button>}
    </View>
  );
}

export interface DataTableLoadingOverlayProps {
  /** Default is the root's `loading`. */
  open?: boolean;
  label?: string;
}
/** Lies over rows that are being refreshed. The views draw it by themselves. */
export function DataTableLoadingOverlay({ open, label }: DataTableLoadingOverlayProps) {
  const theme = useTheme();
  const { loading, labels } = useDataTableContext();
  if (!(open ?? loading)) return null;
  return (
    <View style={[StyleSheet.absoluteFill, styles.overlay]}>
      <View style={[StyleSheet.absoluteFill, { backgroundColor: theme.surface.canvas, opacity: 0.6 }]} />
      <View accessible accessibilityRole="progressbar" accessibilityLabel={label ?? labels.loading} accessibilityLiveRegion="polite" style={[styles.badge, { gap: theme.spacing.gapIcon, borderRadius: theme.radius.full, paddingHorizontal: theme.space[3], minHeight: theme.size.xs, backgroundColor: theme.surface.overlay.solid, boxShadow: theme.surface.overlay.shadow ?? undefined }]}>
        <SpinnerRing size={16} color={theme.color.primarySolid} />
        <Text size="2">{label ?? labels.loading}</Text>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  empty: { alignItems: "center", justifyContent: "center" },
  center: { textAlign: "center" },
  row: { flexDirection: "row", alignItems: "center" },
  more: { alignItems: "center", justifyContent: "center" },
  overlay: { alignItems: "center", justifyContent: "center", zIndex: 5 },
  badge: { flexDirection: "row", alignItems: "center" },
});
