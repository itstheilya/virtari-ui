import type { ReactNode } from "react";
import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import Animated, { useAnimatedStyle } from "react-native-reanimated";
import { Surface, useTheme } from "@virtari-packages/native-core";
import { Button, type ButtonProps } from "@virtari-packages/native-button";
import { usePresence } from "@virtari-packages/native-primitives";
import { Text, type TextProps } from "@virtari-packages/native-text";
import { useDataTableContext } from "./context";
import type { Row } from "./types";

export interface BulkContext<TData> {
  /** Selected rows that are loaded. */
  selectedRows: Row<TData>[];
  /** Also counts selected rows on other server pages. */
  selectedCount: number;
  clearSelection: () => void;
}
export interface DataTableBulkActionsProps<TData> {
  /** Your actions, between the count and the clear button. */
  children?: ReactNode | ((context: BulkContext<TData>) => ReactNode);
  isAllAcrossPagesSelected?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** A bar that rises while rows are selected. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export function DataTableBulkActions<TData = any>({ children, isAllAcrossPagesSelected = false, style }: DataTableBulkActionsProps<TData>) {
  const theme = useTheme();
  const { table } = useDataTableContext<TData>();
  const selectedCount = table.getSelectedCount();
  const presence = usePresence(selectedCount > 0 || isAllAcrossPagesSelected, { spring: "settle" });
  const move = useAnimatedStyle(() => ({ opacity: presence.opacity.value, transform: [{ translateY: 12 * (1 - presence.progress.value) }] }));
  if (!presence.mounted) return null;
  return (
    <Animated.View style={[move, style]}>
      <Surface role="navigation" radius={theme.radius.surface} style={[styles.bar, { gap: theme.spacing.slotGap, padding: theme.space[2], paddingStart: theme.space[4] }]}>
        <DataTableBulkCount style={styles.count} />
        {typeof children === "function" ? children({ selectedRows: table.getSelectedRowModel().rows, selectedCount, clearSelection: table.resetRowSelection }) : children}
        <DataTableBulkClear />
      </Surface>
    </Animated.View>
  );
}

export interface DataTableBulkCountProps extends Omit<TextProps, "children"> { count?: number; label?: (count: number) => string }
export function DataTableBulkCount({ count, label, ...props }: DataTableBulkCountProps) {
  const { table, labels } = useDataTableContext();
  return <Text size="2" weight="medium" accessibilityLiveRegion="polite" {...props}>{(label ?? labels.selected)(count ?? table.getSelectedCount())}</Text>;
}

export function DataTableBulkClear({ children, ...props }: ButtonProps) {
  const { table, labels } = useDataTableContext();
  return <Button size="sm" variant="ghost" color="contrast" onPress={table.resetRowSelection} {...props}>{children ?? labels.clearSelection}</Button>;
}

export interface DataTableSelectAllAcrossPagesProps {
  /** Rows on all pages. */
  totalCount: number;
  isAllAcrossPagesSelected: boolean;
  onSelectAll: () => void;
  onClear: () => void;
}
/** Offers every page once this page is fully selected. The rows of other pages are yours to act on. */
export function DataTableSelectAllAcrossPages({ totalCount, isAllAcrossPagesSelected, onSelectAll, onClear }: DataTableSelectAllAcrossPagesProps) {
  const theme = useTheme();
  const { table, labels } = useDataTableContext();
  const here = table.getRowModel().rows.length;
  if (!isAllAcrossPagesSelected && !(table.getIsAllPageRowsSelected() && totalCount > here)) return null;
  return (
    <View accessibilityLiveRegion="polite" style={[styles.bar, { gap: theme.spacing.slotGap, justifyContent: "center" }]}>
      <Text size="2" tone="muted">{isAllAcrossPagesSelected ? labels.allSelected(totalCount) : labels.allOnPageSelected(here)}</Text>
      <Button size="sm" variant="link" onPress={isAllAcrossPagesSelected ? onClear : onSelectAll}>{isAllAcrossPagesSelected ? labels.clearSelection : labels.selectAllRows(totalCount)}</Button>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  count: { flexGrow: 1 },
});
