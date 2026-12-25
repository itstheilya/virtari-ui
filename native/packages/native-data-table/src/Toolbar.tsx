import { useEffect, useRef, useState } from "react";
import { StyleSheet, View, useWindowDimensions, type StyleProp, type ViewProps, type ViewStyle } from "react-native";
import IconArrowDown from "@tabler/icons-react-native/IconArrowDown";
import IconArrowUp from "@tabler/icons-react-native/IconArrowUp";
import IconArrowsSort from "@tabler/icons-react-native/IconArrowsSort";
import IconChevronDown from "@tabler/icons-react-native/IconChevronDown";
import IconColumns3 from "@tabler/icons-react-native/IconColumns3";
import IconLayoutGrid from "@tabler/icons-react-native/IconLayoutGrid";
import IconLayoutList from "@tabler/icons-react-native/IconLayoutList";
import IconSearch from "@tabler/icons-react-native/IconSearch";
import IconTable from "@tabler/icons-react-native/IconTable";
import IconX from "@tabler/icons-react-native/IconX";
import { useTheme, type ControlSize } from "@virtari-packages/native-core";
import { Button, type ButtonSize } from "@virtari-packages/native-button";
import { Icon } from "@virtari-packages/native-icons";
import { Pressable } from "@virtari-packages/native-primitives";
import { SegmentedControl, SegmentedControlItem, type SegmentedControlSize } from "@virtari-packages/native-segmented-control";
import { Text } from "@virtari-packages/native-text";
import { useEvent } from "@virtari-packages/native-utils";
import { useDataTableContext } from "./context";
import { NARROW } from "./DataTable.tokens";
import { parseNumber } from "./Editing";
import { Field } from "./Field";
import { Popup } from "./Popup";
import type { Column, DataTableViewMode } from "./types";

export interface DataTableToolbarProps extends Omit<ViewProps, "ref"> {}

/** Search, filters and buttons above the table. They wrap when they run out of room. */
export function DataTableToolbar({ style, ...props }: DataTableToolbarProps) {
  const theme = useTheme();
  return <View role="toolbar" {...props} style={[styles.toolbar, { gap: theme.spacing.slotGap }, style]} />;
}

export interface DataTableSearchFieldProps {
  placeholder?: string;
  accessibilityLabel?: string;
  /** Milliseconds after the last letter before rows are filtered. */
  debounceMs?: number;
  clearable?: boolean;
  size?: ControlSize;
  onValueChange?: (value: string) => void;
  style?: StyleProp<ViewStyle>;
}

/** Searches every column that has data. */
export function DataTableSearchField({ placeholder, accessibilityLabel, debounceMs = 150, clearable = true, size = "sm", onValueChange, style }: DataTableSearchFieldProps) {
  const theme = useTheme();
  const { table, labels } = useDataTableContext();
  const applied = table.getState().globalFilter;
  const [typed, setTyped] = useState(applied);
  const sent = useRef(applied);
  const send = useEvent((next: string) => { sent.current = next; table.setGlobalFilter(next); onValueChange?.(next); });
  useEffect(() => {
    // The search was changed elsewhere, by "Clear filters" for example.
    if (applied !== sent.current) { sent.current = applied; setTyped(applied); }
  }, [applied]);
  useEffect(() => {
    if (typed === sent.current) return;
    const timer = setTimeout(() => send(typed), debounceMs);
    return () => clearTimeout(timer);
  }, [typed, debounceMs, send]);
  return (
    <Field
      size={size}
      value={typed}
      onChangeText={setTyped}
      onSubmitEditing={() => { if (typed !== sent.current) send(typed); }}
      inputMode="search"
      returnKeyType="search"
      autoCapitalize="none"
      autoCorrect={false}
      placeholder={placeholder ?? labels.search}
      accessibilityLabel={accessibilityLabel ?? placeholder ?? labels.search}
      style={[styles.search, style]}
      before={<Icon icon={IconSearch} size="sm" color="muted" />}
      after={clearable && typed ? (
        <Pressable accessibilityRole="button" accessibilityLabel={labels.clearSearch} onPress={() => { setTyped(""); send(""); }} scale="icon" radius={theme.radius.full} style={{ padding: 4 }}>
          <Icon icon={IconX} size="sm" color="muted" />
        </Pressable>
      ) : null}
    />
  );
}
/** The web's older name for the search field. */
export const DataTableGlobalFilter = DataTableSearchField;

export interface DataTableColumnVisibilityProps {
  /** Which columns are offered. Default is every one that can be hidden. */
  filter?: (column: Column<unknown>) => boolean;
  size?: ButtonSize;
}
export function DataTableColumnVisibility({ filter, size = "sm" }: DataTableColumnVisibilityProps) {
  const { table, labels } = useDataTableContext();
  const columns = table.getAllLeafColumns().filter((column) => column.getCanHide() && (filter?.(column) ?? true));
  const shown = table.getVisibleLeafColumns().filter((column) => column.hasValue).length;
  return (
    <Popup
      label={labels.columns}
      align="end"
      items={columns.map((column) => ({
        id: column.id, label: column.label, checked: column.getIsVisible(), stay: true,
        // A table without any column has no way back.
        disabled: column.hasValue && column.getIsVisible() && shown === 1,
        onPress: () => column.toggleVisibility(),
      }))}
    >
      {(trigger) => <Button {...trigger} size={size} variant="soft" color="contrast" accessibilityLabel={labels.columns}><Icon icon={IconColumns3} /></Button>}
    </Popup>
  );
}

export interface DataTableSortMenuProps { size?: ButtonSize }
/** Sorting for the card view, which has no headings to tap. */
export function DataTableSortMenu({ size = "sm" }: DataTableSortMenuProps) {
  const { table, labels } = useDataTableContext();
  return (
    <Popup
      label={labels.sort}
      align="end"
      items={table.getAllLeafColumns().filter((column) => column.getCanSort()).map((column) => {
        const sorted = column.getIsSorted();
        return {
          id: column.id, label: column.label, stay: true, onPress: () => column.toggleSorting(),
          state: sorted === "asc" ? labels.sortAscending : sorted === "desc" ? labels.sortDescending : labels.notSorted,
          mark: sorted ? <Icon icon={sorted === "asc" ? IconArrowUp : IconArrowDown} size="sm" color="primary" stroke={2.25} /> : null,
        };
      })}
    >
      {(trigger) => <Button {...trigger} size={size} variant="soft" color="contrast" accessibilityLabel={labels.sort}><Icon icon={IconArrowsSort} /></Button>}
    </Popup>
  );
}

export interface DataTableViewModeToggleProps {
  /** The views to choose from, in order. Default: all three. */
  modes?: Exclude<DataTableViewMode, "auto">[];
  size?: SegmentedControlSize;
}

const VIEW_ICONS = { table: IconTable, cards: IconLayoutGrid, list: IconLayoutList };

/** Switches between the table, cards and the compact list. */
export function DataTableViewModeToggle({ modes = ["table", "cards", "list"], size = "sm" }: DataTableViewModeToggleProps) {
  const { viewMode, setViewMode, labels } = useDataTableContext();
  const narrow = useWindowDimensions().width < NARROW;
  const shown = viewMode === "auto" ? (narrow ? "cards" : "table") : viewMode;
  const names = { table: labels.tableView, cards: labels.cardsView, list: labels.listView };
  return (
    <SegmentedControl size={size} value={shown} onValueChange={(mode) => setViewMode(mode as DataTableViewMode)} accessibilityLabel={labels.viewMode}>
      {modes.map((mode) => <SegmentedControlItem key={mode} value={mode} accessibilityLabel={names[mode]} icon={<Icon icon={VIEW_ICONS[mode]} />} />)}
    </SegmentedControl>
  );
}

/* eslint-disable @typescript-eslint/no-explicit-any */
export interface UseColumnFilterResult<T> { value: T | undefined; setValue: (next: T | undefined) => void; clear: () => void; isActive: boolean }
export function useColumnFilter<T>(column: Column<any>): UseColumnFilterResult<T> {
  return { value: column.getFilterValue() as T | undefined, setValue: column.setFilterValue, clear: () => column.setFilterValue(undefined), isActive: column.getIsFiltered() };
}

/** Filters take a column or its id. */
function useColumn(column: Column<any> | string): Column<any> {
  const { table } = useDataTableContext();
  const found = typeof column === "string" ? table.getColumn(column) : column;
  if (!found) throw new Error(`Virtari DataTable: there is no column "${String(column)}".`);
  return found;
}

export interface SelectFilterOption { value: string; label?: string }
export interface SelectFilterProps {
  column: Column<any> | string;
  /** Default is every value in the data. */
  options?: (string | SelectFilterOption)[];
  multiple?: boolean;
  /** The choice that removes the filter. */
  placeholder?: string;
  size?: ButtonSize;
}
/** A button that opens the column's values. */
export function SelectFilter({ column: given, options, multiple = false, placeholder, size = "sm" }: SelectFilterProps) {
  const { labels } = useDataTableContext();
  const column = useColumn(given);
  const { value, setValue, isActive } = useColumnFilter<string | string[]>(column);
  const chosen = value === undefined ? [] : [value].flat();
  const list = options?.map((option) => (typeof option === "string" ? { value: option, label: option } : { value: option.value, label: option.label ?? option.value }))
    ?? [...column.getFacetedUniqueValues().keys()].filter((item) => item != null && item !== "").map((item) => ({ value: String(item), label: String(item) })).sort((a, b) => a.label.localeCompare(b.label));
  const names = list.filter((option) => chosen.includes(option.value)).map((option) => option.label);
  // Always a list, so a choice matches the whole value and not a part of it.
  const pick = (option: string) => setValue(!multiple ? [option] : chosen.includes(option) ? chosen.filter((item) => item !== option) : [...chosen, option]);
  return (
    <Popup
      label={labels.filter(column.label)}
      items={[
        { id: "", label: placeholder ?? labels.all, checked: !isActive, onPress: () => setValue(undefined) },
        ...list.map((option) => ({ id: `value-${option.value}`, label: option.label, checked: chosen.includes(option.value), stay: multiple, onPress: () => pick(option.value) })),
      ]}
    >
      {(trigger) => (
        <Button {...trigger} size={size} variant="soft" color={isActive ? "primary" : "contrast"} rightSection={<Icon icon={IconChevronDown} size="sm" />}>
          {names.length ? `${column.label}: ${names.length > 1 ? names.length : names[0]}` : column.label}
        </Button>
      )}
    </Popup>
  );
}

export interface TextFilterProps { column: Column<any> | string; placeholder?: string; style?: StyleProp<ViewStyle> }
export function TextFilter({ column: given, placeholder, style }: TextFilterProps) {
  const { labels } = useDataTableContext();
  const column = useColumn(given);
  const { value, setValue } = useColumnFilter<string>(column);
  return <Field value={value ?? ""} onChangeText={(next) => setValue(next || undefined)} placeholder={placeholder ?? column.label} accessibilityLabel={labels.filter(column.label)} autoCapitalize="none" style={[styles.field, style]} />;
}

export type NumberRange = [number | undefined, number | undefined];
export interface NumberFilterProps { column: Column<any> | string; placeholder?: [string, string]; style?: StyleProp<ViewStyle> }
export function NumberFilter({ column: given, placeholder, style }: NumberFilterProps) {
  const theme = useTheme();
  const { labels } = useDataTableContext();
  const column = useColumn(given);
  const { value, setValue } = useColumnFilter<NumberRange>(column);
  const [typed, setTyped] = useState<[string, string]>([value?.[0]?.toString() ?? "", value?.[1]?.toString() ?? ""]);
  const active = value !== undefined;
  const was = useRef(active);
  useEffect(() => { if (was.current && !active && typed.some((part) => parseNumber(part) !== undefined)) setTyped(["", ""]); was.current = active; }, [active, typed]);
  const change = (at: 0 | 1) => (next: string) => {
    const both: [string, string] = at === 0 ? [next, typed[1]] : [typed[0], next];
    setTyped(both);
    was.current = false;
    setValue([parseNumber(both[0]), parseNumber(both[1])]);
  };
  const field = (at: 0 | 1, name: string) => (
    <Field value={typed[at]} onChangeText={change(at)} inputMode="decimal" placeholder={placeholder?.[at] ?? name} accessibilityLabel={`${labels.filter(column.label)}, ${name}`} style={styles.number} />
  );
  return (
    <View style={[styles.row, { gap: theme.space[1.5] }, style]}>
      {field(0, labels.minimum)}
      <Text tone="muted" aria-hidden accessible={false}>–</Text>
      {field(1, labels.maximum)}
    </View>
  );
}

const styles = StyleSheet.create({
  toolbar: { flexDirection: "row", flexWrap: "wrap", alignItems: "center" },
  search: { flexGrow: 1, flexShrink: 1, flexBasis: 160 },
  field: { flexGrow: 1, flexBasis: 120, maxWidth: 240 },
  number: { width: 88 },
  row: { flexDirection: "row", alignItems: "center" },
});
