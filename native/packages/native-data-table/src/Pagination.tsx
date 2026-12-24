import { StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconChevronLeft from "@tabler/icons-react-native/IconChevronLeft";
import IconChevronRight from "@tabler/icons-react-native/IconChevronRight";
import { useTheme } from "@virtari-packages/native-core";
import { Button, type ButtonSize } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { useDataTableContext } from "./context";
import { Popup } from "./Popup";

export interface DataTablePaginationProps {
  /** Offers a choice of page size. */
  pageSizeOptions?: number[];
  size?: ButtonSize;
  hidePageSize?: boolean;
  hidePageNumbers?: boolean;
  hideInfo?: boolean;
  style?: StyleProp<ViewStyle>;
}

/** Previous, next and where you are. A row of page numbers is too small to hit on a phone. */
export function DataTablePagination({ pageSizeOptions, size = "sm", hidePageSize = false, hidePageNumbers = false, hideInfo = false, style }: DataTablePaginationProps) {
  const theme = useTheme();
  const { table, labels, mode } = useDataTableContext();
  const { pageIndex, pageSize } = table.getState().pagination;
  const total = table.getRowCount(), count = table.getRowModel().rows.length;
  const known = mode === "client" || total > count;
  return (
    <View style={[styles.row, { gap: theme.spacing.slotGap }, style]}>
      {!hidePageSize && pageSizeOptions?.length ? (
        <Popup
          label={labels.rowsPerPageMenu}
          items={pageSizeOptions.map((option) => ({ id: String(option), label: labels.rowsPerPage(option), checked: option === pageSize, onPress: () => table.setPageSize(option) }))}
        >
          {(trigger) => <Button {...trigger} size={size} variant="ghost" color="contrast" rightSection={<Icon icon={IconChevronDown} size="sm" />}>{labels.rowsPerPage(pageSize)}</Button>}
        </Popup>
      ) : null}
      {hideInfo ? <View style={styles.info} /> : (
        <Text size="2" tone="muted" accessibilityLiveRegion="polite" style={styles.info}>
          {known ? labels.range(total ? pageIndex * pageSize + 1 : 0, Math.min(total, pageIndex * pageSize + count), total) : ""}
        </Text>
      )}
      <View style={[styles.row, { gap: theme.space[1] }]}>
        <Button size={size} variant="ghost" color="contrast" accessibilityLabel={labels.previousPage} disabled={!table.getCanPreviousPage()} onPress={table.previousPage}><Icon icon={IconChevronLeft} directional /></Button>
        {hidePageNumbers ? null : (
          <Text size="2" weight="medium" accessibilityLabel={labels.page(pageIndex + 1, table.getPageCount())} style={styles.page}>
            {known ? `${pageIndex + 1} / ${table.getPageCount()}` : pageIndex + 1}
          </Text>
        )}
        <Button size={size} variant="ghost" color="contrast" accessibilityLabel={labels.nextPage} disabled={!table.getCanNextPage()} onPress={table.nextPage}><Icon icon={IconChevronRight} directional /></Button>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center" },
  info: { flex: 1 },
  page: { minWidth: 44, textAlign: "center", fontVariant: ["tabular-nums"] },
});
