import { createContext, useCallback, useContext, useEffect, useMemo, useRef } from "react";
import { usePanGesture } from "react-native-gesture-handler";
import { useAnimatedReaction, useDerivedValue, useSharedValue, type SharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { DWELL, HOLD } from "./DropdownMenu.tokens";

interface RowBox { id: string; y: number; h: number; color: string }
interface Row {
  view: { current: ViewRef | null };
  color: string;
  /** Written when it is measured, so the row can fade in by its place. */
  at: SharedValue<number>;
  choose: () => void;
  dwell?: () => void;
}

/**
 * One finger over a list of rows. It can start on the trigger, before the menu
 * exists, slide onto a row and let go there. Rows are measured in layout
 * coordinates, so hits are right while the panel is still growing.
 */
export interface MenuTrack {
  /** The row under the finger, or the one pressed, hovered or focused. */
  active: SharedValue<RowBox | null>;
  held: SharedValue<string | null>;
  finger: SharedValue<{ x: number; y: number } | null>;
  /** The visible panel in window coordinates. */
  panel: SharedValue<{ x: number; y: number; w: number; h: number } | null>;
  scroll: SharedValue<number>;
  content: { current: ViewRef | null };
  register: (id: string, row: Row) => () => void;
  measure: () => void;
  /** True while a slide is ending, when browsers still report a press. */
  sliding: { current: boolean };
  begin: () => void;
  release: (id: string | null) => void;
  /** For the trigger: hold to open, then slide. */
  hold: ReturnType<typeof usePanGesture>;
}
export const MenuTrackContext = createContext<MenuTrack | null>(null);
export function useMenuTrackContext() {
  const track = useContext(MenuTrackContext);
  if (!track) throw new Error("Virtari menu items must be inside their menu's content.");
  return track;
}

export function useMenuTrack({ open, onOpen, disabled = false }: { open: boolean; onOpen: () => void; disabled?: boolean }): MenuTrack {
  const rows = useRef(new Map<string, Row>());
  const boxes = useSharedValue<RowBox[]>([]);
  const finger = useSharedValue<{ x: number; y: number } | null>(null);
  const panel = useSharedValue<{ x: number; y: number; w: number; h: number } | null>(null);
  const scroll = useSharedValue(0);
  const held = useSharedValue<string | null>(null);
  const content = useRef<ViewRef | null>(null);
  const sliding = useRef(false);
  const frame = useRef(0);
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);

  const active = useDerivedValue<RowBox | null>(() => {
    const point = finger.value, area = panel.value;
    if (!point) return boxes.value.find((row) => row.id === held.value) ?? null;
    if (!area || point.x < area.x - 8 || point.x > area.x + area.w + 8 || point.y < area.y || point.y > area.y + area.h) return null;
    const y = point.y - area.y + scroll.value;
    return boxes.value.find((row) => y >= row.y && y < row.y + row.h) ?? null;
  });

  const measure = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const parent = content.current;
      if (!parent) return;
      const found: RowBox[] = [];
      let left = rows.current.size;
      const done = () => { if (--left === 0) boxes.value = found; };
      rows.current.forEach((row, id) => {
        if (!row.view.current) { done(); return; }
        row.view.current.measureLayout(parent as never, (_x, y, _w, h) => {
          found.push({ id, y, h, color: row.color });
          row.at.value = y;
          done();
        }, done);
      });
    });
  }, [boxes]);

  const register = useCallback((id: string, row: Row) => {
    rows.current.set(id, row);
    measure();
    return () => { if (rows.current.get(id) === row) { rows.current.delete(id); measure(); } };
  }, [measure]);

  useEffect(() => {
    if (open) return;
    held.value = null;
    panel.value = null;
    scroll.value = 0;
  }, [open, held, panel, scroll]);
  useEffect(() => () => { cancelAnimationFrame(frame.current); clearTimeout(timer.current); }, []);

  const begin = useEvent(() => { sliding.current = true; if (!open) onOpen(); });
  const over = useCallback((id: string | null) => {
    clearTimeout(timer.current);
    if (id === null) return;
    timer.current = setTimeout(() => rows.current.get(id)?.dwell?.(), DWELL);
  }, []);
  const release = useCallback((id: string | null) => {
    clearTimeout(timer.current);
    setTimeout(() => { sliding.current = false; }, 60);
    if (id !== null) rows.current.get(id)?.choose();
  }, []);
  useAnimatedReaction(() => (finger.value ? active.value?.id ?? null : null), (id, before) => {
    if (id !== before) scheduleOnRN(over, id);
  });

  const hold = useFinger({ finger, active, begin, release, enabled: !disabled, after: HOLD });

  return useMemo(() => ({ active, held, finger, panel, scroll, content, register, measure, sliding, begin, release, hold }), [active, held, finger, panel, scroll, register, measure, begin, release, hold]);
}

function useFinger({ finger, active, begin, release, enabled, after, distance }: Pick<MenuTrack, "finger" | "active" | "begin" | "release"> & { enabled: boolean; after?: number; distance?: number }) {
  return usePanGesture({
    enabled,
    activateAfterLongPress: after,
    minDistance: distance,
    onActivate: (event) => {
      "worklet";
      finger.value = { x: event.absoluteX, y: event.absoluteY };
      scheduleOnRN(begin);
    },
    onUpdate: (event) => { "worklet"; finger.value = { x: event.absoluteX, y: event.absoluteY }; },
    onFinalize: (event) => {
      "worklet";
      if (!finger.value) return;
      const id = event.canceled ? null : active.value?.id ?? null;
      finger.value = null;
      scheduleOnRN(release, id);
    },
  });
}

/** For the panel: slide between the rows of an open menu. Off while the menu scrolls. */
export const useMenuSlide = (track: MenuTrack, enabled: boolean) => useFinger({ ...track, enabled, distance: 6 });
