import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  useSyncExternalStore,
  type FocusEvent,
  type MouseEvent,
} from "react";
import * as ToastPrimitive from "@virtari-packages/primitives/toast";
import { cn } from "@virtari-packages/utils";
import { toastStore } from "./store";
import { ToastItem, type ToastLayout } from "./ToastItem";
import type { ToastData, ToasterProps, ToastPosition } from "./types";

const SWIPE_DIRECTION_MAP: Record<
  ToastPosition,
  "right" | "left" | "up" | "down"
> = {
  "top-left": "left",
  "top-center": "up",
  "top-right": "right",
  "bottom-left": "left",
  "bottom-center": "down",
  "bottom-right": "right",
};

const EMPTY: readonly ToastData[] = Object.freeze([]);

function getServerSnapshot(): readonly ToastData[] {
  return EMPTY;
}

const DEFAULT_HEIGHT = 64;
/** Space between the toasts of an open stack. */
const GAP = 16;
/** How far each toast of a closed stack shows past the one in front of it. */
const PEEK = 10;
/** Long enough to cross the space between two toasts without closing the stack. */
const LEAVE_DELAY = 150;

const DEFAULT_HOTKEY = Object.freeze(["F8"]);

export function Toaster({
  position = "top-right",
  duration = 4000,
  visibleToasts = 3,
  expand = false,
  hotkey,
  swipeThreshold,
  dir,
  className,
  closeLabel = "Close notification",
  maxToasts,
  label = "Notifications",
  timerMode = "parallel",
  pauseMode = "hover",
}: ToasterProps) {
  useEffect(() => {
    toastStore.setDefaultDuration(duration);
  }, [duration]);

  useEffect(() => {
    toastStore.setMaxToasts(maxToasts);
  }, [maxToasts]);

  const toasts = useSyncExternalStore(
    toastStore.subscribe,
    toastStore.getSnapshot,
    getServerSnapshot,
  );

  const [heights, setHeights] = useState<Map<string, number>>(() => new Map());
  const [isExpanded, setIsExpanded] = useState(expand);
  const hoverTimeout = useRef<number | null>(null);

  const [leaving, setLeaving] = useState<ReadonlySet<string>>(() => new Set());
  const onLeavingChange = useCallback((id: string, isLeaving: boolean) => {
    setLeaving((prev) => {
      if (prev.has(id) === isLeaving) return prev;
      const next = new Set(prev);
      if (isLeaving) next.add(id);
      else next.delete(id);
      return next;
    });
  }, []);

  const reportHeight = useCallback((id: string, height: number) => {
    setHeights((prev) => {
      if (prev.get(id) === height) return prev;
      const next = new Map(prev);
      next.set(id, height);
      return next;
    });
  }, []);

  useEffect(() => {
    setHeights((prev) => {
      if (prev.size === 0) return prev;
      const ids = new Set(toasts.map((t) => t.id));
      let changed = false;
      const next = new Map(prev);
      for (const key of Array.from(next.keys())) {
        if (!ids.has(key)) {
          next.delete(key);
          changed = true;
        }
      }
      return changed ? next : prev;
    });
  }, [toasts]);

  const isBottom = position.startsWith("bottom");

  /* Where each toast stood last time. One that leaves keeps that place while
     the others already close up, and one pushed past `visibleToasts` stays
     mounted long enough to fade. */
  const placed = useRef<Map<string, ToastLayout>>(new Map());

  const items = useMemo(() => {
    const staying = toasts.filter((t) => !leaving.has(t.id));
    const stack = staying.slice(-visibleToasts).reverse();
    const pushedOut = staying[staying.length - visibleToasts - 1];
    if (pushedOut && placed.current.has(pushedOut.id)) stack.push(pushedOut);

    const frontHeight = stack[0] && heights.get(stack[0].id);
    let cumulative = 0;
    const out = stack.map((toast, index) => {
      const own = heights.get(toast.id);
      const distance = isExpanded ? cumulative : index * PEEK;
      cumulative += (own ?? DEFAULT_HEIGHT) + GAP;
      const layout: ToastLayout = {
        index,
        offset: isBottom ? -distance : distance,
        height: isExpanded ? own : (frontHeight ?? own),
        expanded: isExpanded,
        hidden: index >= visibleToasts,
      };
      return { toast, layout };
    });
    for (const toast of toasts) {
      const layout = leaving.has(toast.id) && placed.current.get(toast.id);
      if (layout) out.push({ toast, layout });
    }
    return out;
  }, [toasts, leaving, visibleToasts, heights, isExpanded, isBottom]);

  useEffect(() => {
    placed.current = new Map(items.map(({ toast, layout }) => [toast.id, layout]));
  }, [items]);

  useEffect(() => {
    setLeaving((prev) => {
      const next = new Set(toasts.filter((t) => prev.has(t.id)).map((t) => t.id));
      return next.size === prev.size ? prev : next;
    });
  }, [toasts]);

  const viewportRef = useRef<HTMLOListElement>(null);

  /* Toasts sit in the layer stack, so this runs only when no newer dialog or
     menu owns Escape. The focused toast goes first, otherwise the newest. */
  const handleEscape = useCallback((focusedId?: string) => {
    const list = toastStore.getSnapshot().filter((t) => !toastStore.isClosing(t.id));
    const target = focusedId ? list.find((t) => t.id === focusedId) : list[list.length - 1];
    if (!target?.dismissible) return;
    if (viewportRef.current?.contains(document.activeElement)) viewportRef.current.focus();
    toastStore.close(target.id);
  }, []);

  const canHover = useCallback(() => {
    if (typeof window === "undefined") return false;
    return window.matchMedia("(hover: hover)").matches;
  }, []);

  const handleMouseEnter = useCallback(() => {
    if (hoverTimeout.current !== null) {
      window.clearTimeout(hoverTimeout.current);
      hoverTimeout.current = null;
    }
    if (!canHover()) return;
    hoverTimeout.current = window.setTimeout(() => setIsExpanded(true), 50);
  }, [canHover]);

  const handleMouseLeave = useCallback(() => {
    if (hoverTimeout.current !== null) {
      window.clearTimeout(hoverTimeout.current);
      hoverTimeout.current = null;
    }
    if (!canHover()) return;
    hoverTimeout.current = window.setTimeout(
      () => setIsExpanded(expand),
      LEAVE_DELAY,
    );
  }, [canHover, expand]);

  /* A closed stack hides all but its newest toast, so keyboard focus opens it. */
  const handleFocus = useCallback((event: FocusEvent<HTMLOListElement>) => {
    if (event.target.matches(":focus-visible")) setIsExpanded(true);
  }, []);
  const handleBlur = useCallback(
    (event: FocusEvent<HTMLOListElement>) => {
      if (event.currentTarget.contains(event.relatedTarget)) return;
      setIsExpanded(expand);
    },
    [expand],
  );

  /* No hover on touch: a tap opens the stack, another closes it. */
  const handleClick = useCallback(
    (event: MouseEvent<HTMLOListElement>) => {
      if (canHover() || (event.target as Element).closest("button, a, input, textarea, select")) return;
      setIsExpanded((open) => expand || !open);
    },
    [canHover, expand],
  );

  useEffect(() => {
    return () => {
      if (hoverTimeout.current !== null) {
        window.clearTimeout(hoverTimeout.current);
      }
    };
  }, []);

  const swipeDirection = SWIPE_DIRECTION_MAP[position];
  const effectiveHotkey = hotkey ?? DEFAULT_HOTKEY;

  return (
    <ToastPrimitive.Provider
      duration={duration}
      swipeDirection={swipeDirection}
      label={label}
    >
      <ToastPrimitive.Viewport
        ref={viewportRef}
        className={cn("vds-toaster", `vds-toaster--${position}`, className)}
        data-position={position}
        data-expanded={isExpanded || undefined}
        // A modal dialog hides everything outside it from assistive technology
        // except live regions, so this keeps toasts readable above a dialog.
        aria-live="off"
        dir={dir}
        hotkey={effectiveHotkey as unknown as string[]}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        onFocus={handleFocus}
        onBlur={handleBlur}
        onClick={handleClick}
      >
        {items.map(({ toast, layout }) => (
          <ToastItem
            key={toast.id}
            toast={toast}
            layout={layout}
            reportHeight={reportHeight}
            onLeavingChange={onLeavingChange}
            closeLabel={closeLabel}
            timerMode={timerMode}
            pauseMode={pauseMode}
            swipeThreshold={swipeThreshold}
            onEscape={handleEscape}
          />
        ))}
      </ToastPrimitive.Viewport>
    </ToastPrimitive.Provider>
  );
}
