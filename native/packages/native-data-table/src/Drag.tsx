import { useMemo, useRef, useState, type ReactNode, type Ref } from "react";
import { AccessibilityInfo, StyleSheet, View, type AccessibilityActionEvent, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector, usePanGesture } from "react-native-gesture-handler";
import Animated, { useAnimatedStyle, useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconArrowBarToDown from "@tabler/icons-react-native/IconArrowBarToDown";
import IconArrowBarToUp from "@tabler/icons-react-native/IconArrowBarToUp";
import IconArrowsSort from "@tabler/icons-react-native/IconArrowsSort";
import IconArrowDown from "@tabler/icons-react-native/IconArrowDown";
import IconArrowUp from "@tabler/icons-react-native/IconArrowUp";
import IconArrowLeft from "@tabler/icons-react-native/IconArrowLeft";
import IconArrowRight from "@tabler/icons-react-native/IconArrowRight";
import IconGripVertical from "@tabler/icons-react-native/IconGripVertical";
import { Button } from "@virtari-packages/native-button";
import { Surface, useDirection, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { Text } from "@virtari-packages/native-text";
import { mergeRefs, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { useDataTableContext, useRowSettings } from "./context";
import { DRAG_LIFT, DROP_LINE, HOLD } from "./DataTable.tokens";
import { DragContext, createDragStore, useDrag, useDragPart, useJustDragged, type DragMark } from "./drag-store";
import { Popup } from "./Popup";
import { columnPeers, moveColumn, type DropEdge } from "./reorder";
import type { Column, ColumnDef, Row } from "./types";

/** Holds the drag of a table and the name that travels under the finger. */
export function DragLayer({ style, children, ref }: { style?: StyleProp<ViewStyle>; children: ReactNode; ref?: Ref<ViewRef> }) {
  const theme = useTheme();
  const [store] = useState(createDragStore);
  const [label, setLabel] = useState<string | null>(null);
  const frame = useRef<ViewRef | null>(null);
  const x = useSharedValue(0), y = useSharedValue(0), left = useSharedValue(0), top = useSharedValue(0), width = useSharedValue(0);
  const value = useMemo(() => ({
    store,
    lift: (name: string, atX: number, atY: number) => {
      frame.current?.measureInWindow((frameX, frameY) => { left.value = frameX; top.value = frameY; });
      x.value = atX; y.value = atY;
      setLabel(name);
    },
    carry: (atX: number, atY: number) => { x.value = atX; y.value = atY; },
    drop: () => setLabel(null),
  }), [store, x, y, left, top]);
  // The name stands above the finger, which would cover it.
  const move = useAnimatedStyle(() => ({ transform: [{ translateX: Math.max(0, x.value - left.value - width.value / 2) }, { translateY: y.value - top.value - DRAG_LIFT }] }));
  const attach = useMemo(() => mergeRefs(frame, ref), [ref]);
  return (
    <DragContext.Provider value={value}>
      <View ref={attach} collapsable={false} style={style}>
        {children}
        {label === null ? null : (
          <Animated.View pointerEvents="none" importantForAccessibility="no-hide-descendants" aria-hidden onLayout={(event) => { width.value = event.nativeEvent.layout.width; }} style={[styles.ghost, { zIndex: theme.layer.dropdown }, move]}>
            <Surface role="overlay" radius={theme.radius.control} style={{ paddingHorizontal: theme.space[3], paddingVertical: theme.space[2], borderWidth: 1, borderColor: theme.color.primarySolid }}>
              <Text size="2" weight="medium" numberOfLines={1}>{label}</Text>
            </Surface>
          </Animated.View>
        )}
      </View>
    </DragContext.Provider>
  );
}

/** The line where the part would land. */
export function DropLine({ mark, gap = 0, reach }: { mark: DragMark; gap?: number; reach?: number }) {
  const theme = useTheme();
  if (!mark || mark === "lifted") return null;
  const beside = mark.endsWith("beside"), before = mark.startsWith("before");
  const away = -(gap + DROP_LINE) / 2;
  const at: ViewStyle = beside
    ? { top: 0, ...(reach ? { height: reach } : { bottom: 0 }), width: DROP_LINE, ...(before ? { start: gap ? away : 0 } : { end: gap ? away : 0 }) }
    : { start: 0, end: 0, height: DROP_LINE, ...(before ? { top: gap ? away : 0 } : { bottom: gap ? away : 0 }) };
  return <View pointerEvents="none" style={[styles.line, at, { backgroundColor: theme.color.primarySolid, borderRadius: DROP_LINE / 2 }]} />;
}

/** A row or a card that others can be dropped next to. */
export function RowPlace({ id, gap, style, children, role }: { id: string; gap?: number; style?: StyleProp<ViewStyle>; children: ReactNode; role?: "listitem" }) {
  const theme = useTheme();
  const { onRowMove } = useRowSettings();
  const { mark, ref } = useDragPart("row", id, !!onRowMove);
  if (!onRowMove && !role) return children;
  return (
    <View ref={ref} role={role} collapsable={false} style={[style, mark === "lifted" ? { opacity: theme.opacity.disabled } : null]}>
      {children}
      <DropLine mark={mark} gap={gap} />
    </View>
  );
}

export interface DataTableRowDragHandleProps<TData> { row: Row<TData> }

/** The grip of a row. Drag it, or press it for the same moves as a menu. */
export function DataTableRowDragHandle<TData>({ row }: DataTableRowDragHandleProps<TData>) {
  const rtl = useDirection() === "rtl";
  const drag = useDrag();
  const { getTable, labels, rowLabel, onRowMove, rowsStay } = useRowSettings<TData>();
  const [open, setOpen] = useState(false);
  const dragged = useJustDragged();
  const enabled = !!onRowMove && !rowsStay;
  const name = rowLabel(row);
  const ids = () => getTable().getRowModel().rows.map(({ id }) => id);

  const begin = useEvent((x: number, y: number) => {
    drag.store.begin("row", row.id, ids());
    const count = row.getIsSelected() ? getTable().getSelectedCount() : 1;
    drag.lift(count > 1 ? labels.selected(count) : name, x, y);
  });
  const follow = useEvent((x: number, y: number) => { drag.carry(x, y); drag.store.follow(x, y, rtl); });
  const end = useEvent((canceled: boolean) => {
    dragged.note();
    drag.drop();
    const landed = drag.store.end();
    if (landed && !canceled) onRowMove?.(row, landed.id, landed.edge);
  });
  const pan = usePanGesture({
    enabled,
    minDistance: 4,
    onActivate: (event) => { "worklet"; scheduleOnRN(begin, event.absoluteX, event.absoluteY); },
    onUpdate: (event) => { "worklet"; scheduleOnRN(follow, event.absoluteX, event.absoluteY); },
    onDeactivate: (event) => { "worklet"; scheduleOnRN(end, !!event.canceled); },
  });

  const go = (to: "up" | "down" | "top" | "bottom") => {
    const list = ids(), at = list.indexOf(row.id);
    const target = to === "up" ? list[at - 1] : to === "down" ? list[at + 1] : to === "top" ? list[0] : list.at(-1);
    const edge: DropEdge = to === "up" || to === "top" ? "before" : "after";
    if (target !== undefined && target !== row.id) onRowMove?.(row, target, edge);
  };
  const list = open ? ids() : [];
  const first = list[0] === row.id, last = list.at(-1) === row.id;
  return (
    <Popup
      label={labels.moveRow(name)}
      open={open}
      onOpenChange={setOpen}
      items={[
        { id: "up", label: labels.moveUp, icon: IconArrowUp, disabled: first, onPress: () => go("up") },
        { id: "down", label: labels.moveDown, icon: IconArrowDown, disabled: last, onPress: () => go("down") },
        { id: "top", label: labels.moveToTop, icon: IconArrowBarToUp, disabled: first, onPress: () => go("top") },
        { id: "bottom", label: labels.moveToBottom, icon: IconArrowBarToDown, disabled: last, onPress: () => go("bottom") },
      ]}
    >
      {(trigger) => (
        <GestureDetector gesture={pan} touchAction="none">
          <View collapsable={false}>
            <Button
              {...trigger}
              size="xs"
              variant="ghost"
              color="contrast"
              disabled={!enabled}
              accessibilityLabel={labels.moveRow(name)}
              accessibilityHint={enabled ? labels.dragHint : labels.sortedRowsStay}
              accessibilityActions={enabled ? [{ name: "activate" }, { name: "up", label: labels.moveUp }, { name: "down", label: labels.moveDown }] : undefined}
              onAccessibilityAction={({ nativeEvent: { actionName } }: AccessibilityActionEvent) => {
                if (actionName === "up" || actionName === "down") go(actionName);
                else setOpen(true);
              }}
              onPress={() => { if (!dragged.recent()) trigger.onPress(); }}
            >
              <Icon icon={IconGripVertical} />
            </Button>
          </View>
        </GestureDetector>
      )}
    </Popup>
  );
}

/** A narrow first column with the grip of each row. On a card it stands before the title. Needs `onRowReorder` on the root. */
export function rowDragColumn<TData>(): ColumnDef<TData> {
  return { id: "__drag", size: 44, align: "center", interactive: true, enableHiding: false, enableResizing: false, cell: ({ row }) => <DataTableRowDragHandle row={row} /> };
}

/** Held and dragged, a heading takes its column with it. Held and let go, it opens the same moves as a menu. */
export function ColumnPlace<TData>({ column, reach, children }: {
  column: Column<TData>;
  /** Length of the line where the column would land. */
  reach: number;
  children: (held: () => boolean, actions: { name: string; label: string }[], act: (name: string) => void) => ReactNode;
}) {
  const theme = useTheme();
  const rtl = useDirection() === "rtl";
  const drag = useDrag();
  const { table, labels } = useDataTableContext<TData>();
  const { mark, ref } = useDragPart("column", column.id, true);
  const [point, setPoint] = useState<{ x: number; y: number; width: number; height: number } | null>(null);
  const [open, setOpen] = useState(false);
  const dragged = useJustDragged();
  const from = useRef({ x: 0, y: 0, moved: false });
  const peers = columnPeers(table, column).map(({ id }) => id);
  const at = peers.indexOf(column.id);
  const put = (target: string | undefined, edge: DropEdge) => {
    if (target === undefined || target === column.id) return;
    moveColumn(table, column, target, edge);
    const rest = peers.filter((id) => id !== column.id);
    AccessibilityInfo.announceForAccessibility(labels.moved(column.label, rest.indexOf(target) + (edge === "before" ? 1 : 2), peers.length));
  };
  const act = (name: string) => (name === "earlier" ? put(peers[at - 1], "before") : name === "later" ? put(peers[at + 1], "after") : column.toggleSorting(undefined, true));

  const begin = useEvent((x: number, y: number) => {
    from.current = { x, y, moved: false };
    drag.store.begin("column", column.id, peers);
    drag.lift(column.label, x, y);
  });
  const follow = useEvent((x: number, y: number) => {
    if (!from.current.moved && Math.hypot(x - from.current.x, y - from.current.y) < 6) return;
    from.current.moved = true;
    drag.carry(x, y);
    drag.store.follow(x, y, rtl);
  });
  const end = useEvent((canceled: boolean) => {
    dragged.note();
    drag.drop();
    const landed = drag.store.end();
    if (canceled) return;
    if (from.current.moved) put(landed?.id, landed?.edge ?? "before");
    else { setPoint({ x: from.current.x, y: from.current.y, width: 0, height: 0 }); setOpen(true); }
  });
  const pan = usePanGesture({
    activateAfterLongPress: HOLD,
    onActivate: (event) => { "worklet"; scheduleOnRN(begin, event.absoluteX, event.absoluteY); },
    onUpdate: (event) => { "worklet"; scheduleOnRN(follow, event.absoluteX, event.absoluteY); },
    onDeactivate: (event) => { "worklet"; scheduleOnRN(end, !!event.canceled); },
  });
  const moves = [
    ...(at > 0 ? [{ name: "earlier", label: labels.moveToStart, icon: rtl ? IconArrowRight : IconArrowLeft }] : []),
    ...(at < peers.length - 1 ? [{ name: "later", label: labels.moveToEnd, icon: rtl ? IconArrowLeft : IconArrowRight }] : []),
    ...(column.getCanSort() ? [{ name: "sort", label: labels.sortAlso, icon: IconArrowsSort }] : []),
  ];
  return (
    <>
      <GestureDetector gesture={pan} touchAction="pan-y">
        <View ref={ref} collapsable={false} style={[styles.heading, mark === "lifted" ? { opacity: theme.opacity.disabled } : null]}>
          {children(dragged.recent, moves.map(({ name, label }) => ({ name, label })), act)}
          <DropLine mark={mark} reach={reach} />
        </View>
      </GestureDetector>
      <Popup label={labels.columnActions(column.label)} open={open} onOpenChange={setOpen} point={point} items={moves.map(({ name, label, icon }) => ({ id: name, label, icon, onPress: () => act(name) }))} />
    </>
  );
}

const styles = StyleSheet.create({
  ghost: { position: "absolute", top: 0, left: 0, maxWidth: 280 },
  heading: { flexGrow: 1, justifyContent: "center" },
  line: { position: "absolute", zIndex: 5 },
});
