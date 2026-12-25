import { useRef, useState } from "react";
import { Platform, StyleSheet, View, type AccessibilityActionEvent, type TextStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { ContentStyleContext, controlText, useDirection, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { PinnedCell, SortMark, tableAccent, tableColors } from "@virtari-packages/native-table";
import { fadeTo, springTo, useEvent } from "@virtari-packages/native-utils";
import { ColumnPlace } from "./Drag";
import { flexRender } from "./columns";
import { useDataTableContext } from "./context";
import { HOLD, RESIZE_HANDLE, RESIZE_STEP } from "./DataTable.tokens";
import { alignOf, flexAlign, type ColumnLayout } from "./Row";
import { DEFAULT_MIN_SIZE } from "./useDataTable";

const web = Platform.OS === "web";

export interface HeaderRowProps<TData> {
  layout: ColumnLayout<TData>[];
  /** `footer` draws the columns' footers in the same grid. */
  part: "header" | "footer";
  /** Length of the guide line under the dragged edge. */
  reach?: number;
  onResizing?: (resizing: boolean) => void;
}

export function HeaderRow<TData>({ layout, part, reach = 0, onResizing }: HeaderRowProps<TData>) {
  const theme = useTheme();
  const { table, metrics, bordered, labels, columnReorder } = useDataTableContext<TData>();
  const colors = tableColors(theme);
  const sorting = table.getState().sorting;
  const foot = part === "footer";
  const line = { borderColor: colors.divider, ...(foot ? { borderTopWidth: 1 } : { borderBottomWidth: 1 }) };
  return (
    <View role="row" {...(web && !foot ? { "aria-rowindex": 1 } : null)} style={[styles.row, { backgroundColor: colors.head }]}>
      {layout.map(({ column, width, sticky, shift, outer }, at) => {
        const def = column.columnDef;
        const sorted = column.getIsSorted();
        const sortable = !foot && column.getCanSort();
        const align = alignOf(column);
        const ink = !foot && sorted ? theme.color.text : theme.color.textMuted;
        const text: TextStyle = { ...theme.type(foot ? metrics.text : metrics.head, foot ? "medium" : "semibold"), color: ink, flexShrink: 1, fontVariant: foot && def.numeric ? ["tabular-nums"] : undefined };
        const padding = column.hasValue ? metrics.paddingHorizontal : theme.space[1];
        const content = (
          <ContentStyleContext.Provider value={{ color: ink, text, iconSize: metrics.icon }}>
            {controlText(flexRender(foot ? def.footer : def.header ?? (column.hasValue ? column.label : null), { table, column }), { numberOfLines: def.wrap ? undefined : 1 })}
          </ContentStyleContext.Provider>
        );
        const state = sorted === "asc" ? "ascending" : sorted === "desc" ? "descending" : "none";
        const rank = sorting.length > 1 && sorted ? sorting.findIndex((item) => item.id === column.id) + 1 : 0;
        const movable = !foot && columnReorder && column.getCanReorder();
        const heading = (move?: { held: () => boolean; actions: { name: string; label: string }[]; act: (name: string) => void }) => (sortable ? (
          <Pressable
            accessibilityRole="button"
            accessibilityValue={web ? undefined : { text: { ascending: labels.sortAscending, descending: labels.sortDescending, none: labels.notSorted }[state] }}
            accessibilityHint={move ? labels.columnHint : labels.sortHint}
            accessibilityActions={web ? undefined : move ? [{ name: "activate" }, ...move.actions] : [{ name: "longpress", label: labels.sortHint }]}
            onAccessibilityAction={({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
              if (!move) column.toggleSorting(undefined, true);
              else if (actionName === "activate") column.toggleSorting();
              else move.act(actionName);
            }}
            onPress={() => { if (!move?.held()) column.toggleSorting(); }}
            // A held heading is being moved, so letting go is not a press.
            onLongPress={() => { if (!move) column.toggleSorting(undefined, true); }}
            delayLongPress={move ? HOLD : undefined}
            ringInset
            hitSlop={0}
            style={({ pressed, hovered }) => [styles.sort, { gap: theme.space[1.5], paddingHorizontal: padding, justifyContent: align === "center" ? "center" : "flex-start", flexDirection: align === "end" ? "row-reverse" : "row" }, pressed || hovered ? { backgroundColor: colors.pressed } : null]}
          >
            {content}
            <SortMark direction={state} size={metrics.icon} color={tableAccent(theme, "primary").solid} />
            {rank ? <ContentStyleContext.Provider value={{ color: ink, text: theme.type("xs", "medium") }}>{controlText(rank)}</ContentStyleContext.Provider> : null}
          </Pressable>
        ) : content);
        const props = {
          role: foot ? "cell" as const : "columnheader" as const,
          ...(web && sortable ? { "aria-sort": state } as object : null),
          style: [
            styles.cell, line,
            { width, minHeight: metrics.minHeight, alignItems: sortable ? "stretch" as const : flexAlign[align], paddingHorizontal: sortable ? 0 : padding },
            bordered === "grid" && at < layout.length - 1 ? { borderEndWidth: 1, borderEndColor: colors.divider } : null,
          ],
          children: (
            <>
              {movable
                ? <ColumnPlace column={column} reach={reach}>{(held, actions, act) => heading({ held, actions, act })}</ColumnPlace>
                : heading()}
              {!foot && column.getCanResize() ? <ResizeHandle column={column} width={width} layout={layout} reach={reach} onResizing={onResizing} /> : null}
            </>
          ),
        };
        return sticky
          ? <PinnedCell key={column.id} {...props} edge={sticky} shift={shift} outer={outer} tints={[colors.head]} />
          : <View key={column.id} {...props} />;
      })}
    </View>
  );
}

function ResizeHandle<TData>({ column, width, layout, reach, onResizing }: { column: ColumnLayout<TData>["column"]; width: number; layout: ColumnLayout<TData>[]; reach: number; onResizing?: (resizing: boolean) => void }) {
  const theme = useTheme();
  const reduced = useReducedMotion();
  const sign = useDirection() === "rtl" ? -1 : 1;
  const { table, labels, columnResizeMode } = useDataTableContext<TData>();
  const { minSize = DEFAULT_MIN_SIZE, maxSize = 1000 } = column.columnDef;
  const live = columnResizeMode === "onChange";
  const pulled = useSharedValue(0), held = useSharedValue(0), last = useSharedValue(0);
  const [active, setActive] = useState(false);
  const origin = useRef(width);

  const begin = useEvent(() => {
    origin.current = width;
    // Columns that were stretched to fill the space keep that width, so only the dragged one changes.
    table.setColumnSizing((now) => ({ ...now, ...Object.fromEntries(layout.map((item) => [item.column.id, item.width])) }));
    setActive(true);
    onResizing?.(true);
  });
  const fit = (size: number) => Math.round(Math.min(maxSize, Math.max(minSize, size)));
  const resize = useEvent((size: number) => table.setColumnSizing((now) => ({ ...now, [column.id]: fit(size) })));
  const follow = useEvent((by: number) => resize(origin.current + by));
  const end = useEvent((by: number, canceled: boolean) => {
    resize(canceled ? origin.current : origin.current + by);
    setActive(false);
    onResizing?.(false);
  });

  const low = minSize - width, high = maxSize - width;
  const bounds = useSharedValue([low, high]);
  const pan = usePanGesture({
    minDistance: 0,
    onActivate: () => {
      "worklet";
      bounds.value = [low, high];
      pulled.value = 0;
      last.value = 0;
      held.value = springTo(1, "press", reduced);
      scheduleOnRN(begin);
    },
    onUpdate: (event) => {
      "worklet";
      const by = Math.min(bounds.value[1]!, Math.max(bounds.value[0]!, event.translationX * sign));
      if (!live) pulled.value = by;
      else if (Math.abs(by - last.value) >= 1) { last.value = by; scheduleOnRN(follow, by); }
    },
    onDeactivate: (event) => {
      "worklet";
      const by = Math.min(bounds.value[1]!, Math.max(bounds.value[0]!, event.translationX * sign));
      pulled.value = 0;
      held.value = fadeTo(0, "fast");
      scheduleOnRN(end, by, !!event.canceled);
    },
  });
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: pulled.value * sign }] }));
  const grip = useAnimatedStyle(() => ({ transform: [{ scaleY: 1 + held.value * 0.5 }, { scaleX: 1 + held.value }] }));
  const step = (by: number) => resize(width + by);

  return (
    <GestureDetector gesture={pan} touchAction="none">
      <Animated.View
        accessible
        accessibilityRole="adjustable"
        accessibilityLabel={labels.resizeColumn(column.label)}
        accessibilityValue={{ min: minSize, max: maxSize, now: Math.round(width) }}
        accessibilityActions={[{ name: "increment" }, { name: "decrement" }]}
        onAccessibilityAction={({ nativeEvent }: AccessibilityActionEvent) => step(nativeEvent.actionName === "increment" ? RESIZE_STEP : -RESIZE_STEP)}
        {...(web ? {
          tabIndex: 0 as const,
          onKeyDown: (event: { key: string; preventDefault: () => void }) => {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            step((event.key === "ArrowRight" ? RESIZE_STEP : -RESIZE_STEP) * sign);
          },
        } as object : null)}
        style={[styles.handle, move]}
      >
        {active ? <View pointerEvents="none" style={[styles.guide, { height: reach, backgroundColor: theme.color.primarySolid }]} /> : null}
        <Animated.View style={[styles.grip, { backgroundColor: active ? theme.color.primarySolid : theme.color.borderStrong }, grip]} />
      </Animated.View>
    </GestureDetector>
  );
}

const styles = StyleSheet.create({
  // Above the rows, so the guide line is drawn over them.
  row: { flexDirection: "row", alignItems: "stretch", minWidth: "100%", zIndex: 3 },
  cell: { justifyContent: "center", flexShrink: 0 },
  sort: { flexGrow: 1, flexDirection: "row", alignItems: "center" },
  handle: { position: "absolute", top: 0, bottom: 0, end: 0, width: RESIZE_HANDLE, alignItems: "flex-end", justifyContent: "center", zIndex: 4 },
  grip: { width: 2, height: 16, borderRadius: 1, marginEnd: 1 },
  guide: { position: "absolute", top: 0, end: 0, width: 2 },
});
