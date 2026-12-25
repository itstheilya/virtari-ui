import { useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Platform, StyleSheet, View, type StyleProp, type ViewStyle } from "react-native";
import { GestureDetector } from "react-native-gesture-handler";
import { useSharedValue } from "react-native-reanimated";
import { scheduleOnRN } from "react-native-worklets";
import { useDirection, useReducedMotion } from "@virtari-packages/native-core";
import { useWindowClass } from "@virtari-packages/native-primitives";
import { fadeTo, springTo, useControllableState, useEvent, type ViewRef } from "@virtari-packages/native-utils";
import { DrawerContext, SidebarContext, type DrawerMotion, type SidebarContextValue, type SidebarPresentation, type SidebarSide } from "./context";
import { usePull } from "./usePull";

export interface SidebarStateProps {
  /** `auto` follows the window: a drawer under 600 points wide, a rail from there, the full column from 840. */
  presentation?: "auto" | SidebarPresentation;
  /** Rail or full column, when docked. Uncontrolled, a medium window starts as a rail and a wide one as `defaultCollapsed`. */
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
  /** Whether the docked column can become a rail. Default true. */
  collapsible?: boolean;
  /** Whether the drawer is out, when it is a drawer. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function useSidebarState({ presentation: wanted = "auto", collapsed, defaultCollapsed = false, onCollapsedChange, collapsible = true, open, defaultOpen = false, onOpenChange }: SidebarStateProps) {
  const { size } = useWindowClass();
  const presentation: SidebarPresentation = wanted === "auto" ? (size === "compact" ? "drawer" : "docked") : wanted;
  const docked = presentation === "docked";
  const [side, setSide] = useState<SidebarSide>("start");
  const [chosen, setChosen] = useControllableState({ value: collapsed, defaultValue: defaultCollapsed, onChange: onCollapsedChange });
  /* A medium window has no room for the column, so it is a rail there until someone opens it.
     That choice is kept apart, so the wide window gets its own state back after a rotation. */
  const medium = wanted === "auto" && size === "medium" && collapsed === undefined;
  const [narrow, setNarrow] = useState(true);
  const rail = medium ? narrow : chosen;
  const setRail = useEvent((next: boolean) => {
    if (!medium) { setChosen(next); return; }
    setNarrow(next);
    onCollapsedChange?.(next);
  });
  const [out, setOut] = useControllableState({ value: open, defaultValue: defaultOpen, onChange: onOpenChange });
  const drawer = useDrawer({ open: out && !docked, setOpen: setOut, side, setSide });

  const context = useMemo<SidebarContextValue>(() => {
    const setCollapsed = (next: boolean) => { if (collapsible) setRail(next); };
    return {
      presentation, collapsible, side,
      collapsed: docked && rail, setCollapsed,
      open: !docked && out, setOpen: setOut,
      toggle: () => (docked ? setCollapsed(!rail) : setOut(!out)),
    };
  }, [presentation, collapsible, side, docked, rail, setRail, out, setOut]);
  return { context, drawer };
}

function useDrawer({ open, setOpen, side, setSide }: { open: boolean; setOpen: (open: boolean) => void; side: SidebarSide; setSide: (side: SidebarSide) => void }): DrawerMotion {
  const reduced = useReducedMotion();
  const rtl = useDirection() === "rtl";
  // 1 when it comes in from the physical left.
  const from = (side === "start") !== rtl ? 1 : -1;
  const position = useSharedValue(open ? 1 : 0), alpha = useSharedValue(1), width = useSharedValue(320);
  const [present, setPresent] = useState(open);
  const triggerRef = useRef<ViewRef | null>(null);
  if (open && !present) setPresent(true);

  const leave = useCallback(() => setPresent(false), []);
  const settle = useEvent((velocity: number) => {
    if (open) {
      if (reduced && position.value < 0.01) alpha.value = 0;
      alpha.value = fadeTo(1, "fast");
      position.value = springTo(1, "glide", reduced, velocity);
      return;
    }
    const done = (finished?: boolean) => {
      "worklet";
      if (!finished) return;
      position.value = 0;
      alpha.value = 1;
      scheduleOnRN(leave);
    };
    if (reduced) alpha.value = fadeTo(0, "fast", "swift", true, done);
    else position.value = springTo(0, "quick", false, velocity, done);
  });
  const first = useRef(true);
  useEffect(() => {
    if (first.current && !open) { first.current = false; return; }
    first.current = false;
    settle(0);
  }, [open, settle]);

  const grab = useCallback(() => setPresent(true), []);
  const release = useEvent((next: boolean, velocity: number) => {
    dropClick();
    setOpen(next);
    // A consumer may refuse, so it comes to rest where the state says.
    requestAnimationFrame(() => settle(velocity));
  });

  return useMemo(() => ({ position, alpha, width, from, mounted: open || present, grab, release, setSide, triggerRef }), [position, alpha, width, from, open, present, grab, release, setSide]);
}

/** Browsers click whatever a drag began on. Native cancels that touch by itself. */
function dropClick() {
  if (Platform.OS !== "web") return;
  const stop = (event: Event) => { event.stopPropagation(); event.preventDefault(); };
  document.addEventListener("click", stop, { capture: true, once: true });
  setTimeout(() => document.removeEventListener("click", stop, true), 60);
}

export interface SidebarProviderProps extends SidebarStateProps {
  /** Strip along the screen edge that a finger can pull the drawer from. 0 turns it off. Default 32. */
  edgeWidth?: number;
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

/**
 * Wraps a screen: the `Sidebar` and the page beside it, in a row. It lets a
 * `SidebarTrigger` anywhere on the page work, and the drawer be pulled from the edge.
 */
export function SidebarProvider({ edgeWidth = 32, style, children, ...props }: SidebarProviderProps) {
  const { context, drawer } = useSidebarState(props);
  const page = useSharedValue(0);
  const pull = usePull(drawer, { enabled: context.presentation === "drawer", edge: edgeWidth, page });
  return (
    <SidebarContext.Provider value={context}>
      <DrawerContext.Provider value={drawer}>
        <GestureDetector gesture={pull} touchAction="pan-y">
          <View collapsable={false} style={[styles.row, style]} onLayout={(event) => { page.value = event.nativeEvent.layout.width; }}>{children}</View>
        </GestureDetector>
      </DrawerContext.Provider>
    </SidebarContext.Provider>
  );
}

const styles = StyleSheet.create({ row: { flex: 1, flexDirection: "row" } });
