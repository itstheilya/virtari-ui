import { useEffect } from "react";
import { StyleSheet, View } from "react-native";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconMinus from "@tabler/icons-react-native/IconMinus";
import { useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { fadeTo, springTo } from "@virtari-packages/native-utils";
import { useDataTableContext } from "./context";
import { CHECKBOX } from "./DataTable.tokens";
import type { ColumnDef, Row } from "./types";

function Box({ checked, label, onPress }: { checked: boolean | "mixed"; label: string; onPress: () => void }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const on = checked !== false;
  const size = useSharedValue(on ? 1 : 0.4), shown = useSharedValue(on ? 1 : 0);
  useEffect(() => {
    size.value = on ? springTo(1, "press", reduced) : fadeTo(0.4, "fast");
    shown.value = fadeTo(on ? 1 : 0, "fast");
  }, [on, reduced, size, shown]);
  const mark = useAnimatedStyle(() => ({ opacity: shown.value, transform: [{ scale: size.value }] }));
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={label}
      accessibilityState={{ checked }}
      onPress={onPress}
      scale="icon"
      radius={Math.min(6, theme.radius.checkbox)}
      style={[styles.box, {
        borderColor: on ? theme.color.primarySolid : theme.surface.field.line,
        backgroundColor: on ? theme.color.primarySolid : "transparent",
      }]}
    >
      <Animated.View style={mark}>
        <View aria-hidden>{checked === "mixed" ? <IconMinus size={14} strokeWidth={3} color={theme.color.onPrimary} /> : <IconCheck size={14} strokeWidth={3} color={theme.color.onPrimary} />}</View>
      </Animated.View>
    </Pressable>
  );
}

export interface DataTableSelectAllCheckboxProps {
  /** `page` selects the rows on screen, `all` every row that passes the filters. */
  scope?: "page" | "all";
}
export function DataTableSelectAllCheckbox({ scope = "page" }: DataTableSelectAllCheckboxProps) {
  const { table, labels } = useDataTableContext();
  const all = scope === "page" ? table.getIsAllPageRowsSelected() : table.getIsAllRowsSelected();
  const some = table.getSelectedCount() > 0 && (scope === "all" || table.getIsSomePageRowsSelected());
  return <Box checked={all ? true : some ? "mixed" : false} label={labels.selectAll} onPress={() => (scope === "page" ? table.toggleAllPageRowsSelected(!all) : table.toggleAllRowsSelected(!all))} />;
}

export interface DataTableRowSelectCheckboxProps<TData = unknown> { row: Row<TData> }
export function DataTableRowSelectCheckbox<TData>({ row }: DataTableRowSelectCheckboxProps<TData>) {
  const { labels, rowLabel } = useDataTableContext();
  return <Box checked={row.getIsSelected()} label={labels.selectRow(rowLabel(row))} onPress={() => row.toggleSelected()} />;
}

/** A ready column of checkboxes. */
export function selectColumn<TData>(column?: Partial<ColumnDef<TData>>): ColumnDef<TData> {
  return {
    id: "select",
    size: 52,
    align: "center",
    interactive: true,
    enableResizing: false,
    enableHiding: false,
    header: () => <DataTableSelectAllCheckbox />,
    cell: ({ row }) => <DataTableRowSelectCheckbox row={row} />,
    ...column,
  };
}

const styles = StyleSheet.create({
  box: { width: CHECKBOX, height: CHECKBOX, borderWidth: 2, alignItems: "center", justifyContent: "center" },
});
