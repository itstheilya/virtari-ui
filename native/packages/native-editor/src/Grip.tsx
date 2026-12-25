import { Platform, View } from "react-native";
import { GestureDetector, useLongPressGesture, usePanGesture, useSimultaneousGestures, useTapGesture } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import IconCheck from "@tabler/icons-react-native/IconCheck";
import IconGripVertical from "@tabler/icons-react-native/IconGripVertical";
import { ContentStyleContext, useReducedMotion, useTheme } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { fadeTo } from "@virtari-packages/native-utils";
import { EDITOR } from "./Editor.tokens";
import type { RowShared } from "./row-types";

/** The row a dragged block would land on: the furthest one whose middle its own middle has passed. */
export function dropIndex(rows: Array<{ y: number; h: number }>, index: number, moved: number): number {
  "worklet";
  const own = rows[index];
  if (!own) return index;
  const centre = own.y + own.h / 2 + moved;
  let to = index;
  for (let i = index + 1; i < rows.length; i++) if (centre > rows[i]!.y + rows[i]!.h / 2) to = i;
  for (let i = index - 1; i >= 0; i--) if (centre < rows[i]!.y + rows[i]!.h / 2) to = i;
  return to;
}

/**
 * The handle of a block. Dragging it reorders, and near the top or bottom of
 * the scroll view the page scrolls under the finger. A tap or a long press
 * chooses the block.
 */
export function Grip({ id, index, last, height, shared }: { id: string; index: number; last: boolean; height: number; shared: RowShared }) {
  const reduced = useReducedMotion();
  const { drag, labels, on } = shared;
  const auto = useSharedValue(0);
  const pan = usePanGesture({
    minDistance: 4,
    onActivate: () => {
      "worklet";
      drag.y.value = 0;
      drag.scrolled.value = 0;
      drag.to.value = index;
      drag.from.value = index;
      scheduleOnRN(on.dragStart);
    },
    onUpdate: (event) => {
      "worklet";
      if (drag.from.value !== index) return;
      drag.y.value = event.translationY;
      drag.to.value = dropIndex(drag.rows.value, index, event.translationY + drag.scrolled.value);
      const top = drag.top.value, bottom = drag.bottom.value;
      const want = top < 0 ? 0 : event.absoluteY < top + EDITOR.dragEdge ? -1 : event.absoluteY > bottom - EDITOR.dragEdge ? 1 : 0;
      if (want !== auto.value) {
        auto.value = want;
        scheduleOnRN(on.dragScroll, want);
      }
    },
    onDeactivate: (event) => {
      "worklet";
      if (drag.from.value !== index) return;
      if (auto.value) {
        auto.value = 0;
        scheduleOnRN(on.dragScroll, 0);
      }
      const rows = drag.rows.value, own = rows[index];
      const to = event.canceled ? index : dropIndex(rows, index, event.translationY + drag.scrolled.value);
      drag.to.value = to;
      const target = rows[to];
      const rest = !own || !target ? 0 : to > index ? target.y + target.h - own.y - own.h : target.y - own.y;
      // A timed landing, not a spring: the order is committed when it ends, and a spring takes a second to come to rest.
      drag.y.value = fadeTo(rest - drag.scrolled.value, 220, "fluid", reduced, () => {
        "worklet";
        scheduleOnRN(on.dragEnd, index, to);
      });
    },
  });
  const tap = useTapGesture({ onActivate: () => { "worklet"; scheduleOnRN(on.pick, id); } });
  const hold = useLongPressGesture({ minDuration: 350, onActivate: () => { "worklet"; scheduleOnRN(on.pick, id); } });
  const gesture = useSimultaneousGestures(pan, tap, hold);
  return (
    <GestureDetector gesture={gesture} touchAction="none" userSelect="none">
      <View
        accessible
        accessibilityLabel={labels.reorder}
        accessibilityActions={[
          { name: "activate", label: labels.selectBlock },
          ...(index > 0 ? [{ name: "decrement", label: labels.moveUp }] : []),
          ...(!last ? [{ name: "increment", label: labels.moveDown }] : []),
        ]}
        onAccessibilityAction={(event) => {
          const { actionName } = event.nativeEvent;
          if (actionName === "activate") on.pick(id);
          else on.step(id, actionName === "increment" ? 1 : -1);
        }}
        hitSlop={{ top: 8, bottom: 8, left: 8, right: 4 }}
        style={[{ width: EDITOR.grip, height, alignItems: "flex-start", justifyContent: "center" }, Platform.OS === "web" ? ({ cursor: "grab" } as object) : null]}
      >
        <Icon icon={IconGripVertical} size={EDITOR.gripIcon} color="subtle" />
      </View>
    </GestureDetector>
  );
}

/** Stands where the grip is while blocks are being chosen: filled when this block is one of them. */
export function PickMark({ selected, height }: { selected: boolean; height: number }) {
  const theme = useTheme();
  return (
    <View aria-hidden style={{ width: EDITOR.grip, height, alignItems: "flex-start", justifyContent: "center" }}>
      <View style={{ width: EDITOR.checkbox, height: EDITOR.checkbox, borderRadius: EDITOR.checkbox / 2, alignItems: "center", justifyContent: "center", borderWidth: 1.5, borderColor: selected ? theme.color.primarySolid : theme.color.borderInput, backgroundColor: selected ? theme.color.primarySolid : "transparent" }}>
        {selected ? <ContentStyleContext.Provider value={{ color: theme.color.onPrimary }}><Icon icon={IconCheck} size={14} stroke={3} /></ContentStyleContext.Provider> : null}
      </View>
    </View>
  );
}
