import {
  memo,
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
  type AnimationEvent as ReactAnimationEvent,
  type CSSProperties,
  type MouseEvent,
  type PointerEvent as ReactPointerEvent,
} from "react";
import * as ToastPrimitive from "../../lib/primitives/toast";
import { animateFrames, prefersReducedMotion, rubberBand, SPRINGS, stepSpring } from "../../lib/utils/spring";
import { cn } from "../../lib/utils/cn";
import { CloseIcon, TOAST_ICON_MAP } from "./icons";
import { toastStore } from "./store";
import type {
  ToastActionConfig,
  ToastData,
  ToastPauseMode,
  ToastTimerMode,
} from "./types";

const PROGRESS_RING_CIRCUMFERENCE = 62.83;

/* Drag tuning */
const DRAG_AXIS_LOCK_THRESHOLD = 6; // px before deciding horizontal vs vertical
const DRAG_DISMISS_DISTANCE = 96; // px
const DRAG_DISMISS_VELOCITY = 0.5; // px/ms (quick flick)
const DRAG_VELOCITY_MIN_DISTANCE = 24; // px
const DRAG_VELOCITY_WINDOW = 80; // ms of movement that count as the flick
const DRAG_RUBBER_LIMIT = 48; // px a toast that cannot be dismissed gives way

const EXIT_ANIMATION_NAMES = new Set([
  "vds-toast-leave",
  "vds-toast-leave-still",
  "vds-toast-swipe-out",
]);
/* Removes the toast even when its exit cannot play (e.g. display: none). */
const EXIT_FALLBACK = 1000; // ms

type SwipeExit = "left" | "right" | null;

/** Where a toast stands in the stack. */
export interface ToastLayout {
  index: number;
  offset: number;
  /** Measured height in px. Closed, every toast is as tall as the front one. */
  height: number | undefined;
  expanded: boolean;
  /** Pushed past `visibleToasts`: faded out, its timer on hold. */
  hidden: boolean;
}

interface ToastItemProps {
  toast: ToastData;
  layout: ToastLayout;
  reportHeight: (id: string, height: number) => void;
  onLeavingChange: (id: string, leaving: boolean) => void;
  closeLabel: string;
  swipeThreshold?: number;
  timerMode: ToastTimerMode;
  pauseMode: ToastPauseMode;
  onEscape: (focusedId?: string) => void;
}

function computeScale(index: number): number {
  return Math.max(0.8, 1 - index * 0.05);
}

function computeOpacity(index: number): number {
  return Math.max(0.55, 1 - index * 0.15);
}

interface ActionBtnProps {
  action: ToastActionConfig;
  toastId: string;
  dataSlot: "primary" | "secondary" | "single";
  defaultVariant: ToastActionConfig["variant"];
  onCloseSoft: () => void;
}

function ActionBtn({
  action,
  toastId: _toastId,
  dataSlot,
  defaultVariant,
  onCloseSoft,
}: ActionBtnProps) {
  const variant = action.variant ?? defaultVariant ?? "ghost";
  const handleClick = useCallback(
    (event: MouseEvent<HTMLButtonElement>) => {
      event.stopPropagation();
      action.onClick();
      if (action.closeOnClick !== false) {
        onCloseSoft();
      }
    },
    [action, onCloseSoft],
  );
  const stopPointer = useCallback(
    (event: ReactPointerEvent<HTMLButtonElement>) => {
      event.stopPropagation();
    },
    [],
  );
  return (
    <button
      type="button"
      className={cn(
        "vds-toast-action",
        `vds-toast-action--${variant}`,
        `vds-toast-action--slot-${dataSlot}`,
      )}
      data-variant={variant}
      data-slot={dataSlot}
      onClick={handleClick}
      onPointerDown={stopPointer}
    >
      {action.label}
    </button>
  );
}

export const ToastItem = memo(function ToastItem({
  toast,
  layout: { index, offset, height, expanded, hidden },
  reportHeight,
  onLeavingChange,
  closeLabel,
  swipeThreshold = DRAG_DISMISS_DISTANCE,
  timerMode,
  pauseMode,
  onEscape,
}: ToastItemProps) {
  const rootRef = useRef<HTMLLIElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);

  /* Open state is local so the primitive can play the exit animation before
     the item is removed from the store (via onAnimationEnd). */
  const [open, setOpen] = useState(true);

  /* The arrival plays once, not again when the toast moves back to the front.
     One that comes back from under the stack only fades in. */
  const [arrived, setArrived] = useState(false);
  const [fromBack] = useState(index > 0);

  /* Progress ring timer */
  const [paused, setPaused] = useState(false);
  const [progress, setProgress] = useState(100);
  const progressRef = useRef(100);
  const startRef = useRef(Date.now());
  const pauseAtRef = useRef<number | null>(null);

  /* Custom horizontal drag */
  const [isDragging, setIsDragging] = useState(false);
  const [swipeExit, setSwipeExit] = useState<SwipeExit>(null);
  const dragX = useRef({ x: 0, v: 0 });
  const dragStartXRef = useRef(0);
  const dragStartYRef = useRef(0);
  const dragSamplesRef = useRef<Array<{ x: number; t: number }>>([]);
  const dragAxisRef = useRef<"horizontal" | "vertical" | null>(null);
  const draggedRef = useRef(false);
  const stopSpringRef = useRef<() => void>(() => {});

  /* Written straight to the node: a drag must not wait for a render. */
  const moveTo = useCallback((x: number) => {
    dragX.current.x = x;
    rootRef.current?.style.setProperty("--vds-toast-drag-x", `${x}px`);
  }, []);

  const springBack = useCallback(
    (velocity: number) => {
      stopSpringRef.current();
      if (prefersReducedMotion(rootRef.current)) return moveTo(0);
      dragX.current.v = velocity * 1000;
      stopSpringRef.current = animateFrames((dt) => {
        const moving = stepSpring(dragX.current, 0, SPRINGS.press, dt);
        moveTo(dragX.current.x);
        return moving;
      });
    },
    [moveTo],
  );

  useEffect(() => () => stopSpringRef.current(), []);

  const hasActions =
    Boolean(toast.action) ||
    Boolean(toast.actions?.primary) ||
    Boolean(toast.actions?.secondary);

  /* A loading toast is announced once by the primitive. Its text becomes a live
     region so the result is announced when a promise settles. */
  const [updatesInPlace] = useState(toast.type === "loading");

  const Icon = TOAST_ICON_MAP[toast.type];
  const showIcon = toast.icon !== false;
  const customIconProvided = toast.icon !== undefined && toast.icon !== false;

  /* ── Height reporting: the content's own height, whatever the stack gives us ── */
  useEffect(() => {
    const root = rootRef.current;
    const content = contentRef.current;
    if (!root || !content) return;
    const report = () =>
      reportHeight(toast.id, content.offsetHeight + root.offsetHeight - root.clientHeight);
    report();
    if (typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(report);
    observer.observe(content);
    return () => observer.disconnect();
  }, [toast.id, reportHeight]);

  /* ── Reset progress timer on duration/id change ── */
  useEffect(() => {
    progressRef.current = 100;
    startRef.current = Date.now();
    pauseAtRef.current = null;
    setProgress(100);
  }, [toast.id, toast.duration, toast.createdAt]);

  /* ── Sequential mode: reset countdown when a stacked toast becomes the
        newest (index transitions > 0 → 0). Parallel mode ignores this. ── */
  const prevIndexRef = useRef(index);
  useEffect(() => {
    if (
      timerMode === "sequential" &&
      prevIndexRef.current > 0 &&
      index === 0 &&
      toast.duration > 0
    ) {
      progressRef.current = 100;
      startRef.current = Date.now();
      pauseAtRef.current = null;
      setProgress(100);
    }
    prevIndexRef.current = index;
  }, [index, timerMode, toast.duration]);

  /* Stable ref to the soft-close callback so the RAF effect can trigger
     dismiss without needing softClose in its deps (which would reset the
     RAF on every render). softClose itself is declared below. */
  const softCloseRef = useRef<((exit: SwipeExit) => void) | null>(null);

  /* ── Animate progress ring + own the auto-dismiss ── */
  useEffect(() => {
    if (!open) return;
    if (toast.duration <= 0) return;
    // Sequential mode: stacked toasts wait — no countdown, no dismiss.
    if (timerMode === "sequential" && index > 0) return;
    if (paused || isDragging || hidden) {
      if (pauseAtRef.current === null) pauseAtRef.current = Date.now();
      return;
    }
    if (pauseAtRef.current !== null) {
      const pausedFor = Date.now() - pauseAtRef.current;
      startRef.current += pausedFor;
      pauseAtRef.current = null;
    }

    let active = true;
    let raf = 0;
    const tick = () => {
      if (!active) return;
      const elapsed = Date.now() - startRef.current;
      const remaining = Math.max(0, toast.duration - elapsed);
      const next = (remaining / toast.duration) * 100;
      if (Math.abs(next - progressRef.current) > 0.5 || remaining <= 0) {
        progressRef.current = next;
        setProgress(next);
      }
      if (remaining <= 0) {
        softCloseRef.current?.(null);
        return;
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => {
      active = false;
      cancelAnimationFrame(raf);
    };
  }, [
    toast.duration,
    toast.id,
    toast.createdAt,
    paused,
    isDragging,
    hidden,
    open,
    timerMode,
    index,
  ]);

  /* ── Soft close (triggers exit animation; removal happens onAnimationEnd) ── */
  const softClose = useCallback(
    (exit: SwipeExit = null) => {
      toastStore.markClosing(toast.id);
      setSwipeExit(exit);
      setOpen(false);
      onLeavingChange(toast.id, true);
    },
    [toast.id, onLeavingChange],
  );

  useEffect(
    () => toastStore.registerCloser(toast.id, () => softClose(null)),
    [toast.id, softClose],
  );

  useEffect(() => {
    if (open) return;
    // Shown again under the same id while it was leaving.
    if (!toastStore.isClosing(toast.id)) {
      setOpen(true);
      setSwipeExit(null);
      moveTo(0);
      onLeavingChange(toast.id, false);
      return;
    }
    const timer = window.setTimeout(() => toastStore.remove(toast.id), EXIT_FALLBACK);
    return () => window.clearTimeout(timer);
  }, [toast, open, moveTo, onLeavingChange]);

  useEffect(() => {
    softCloseRef.current = softClose;
  }, [softClose]);

  const handleOpenChange = useCallback(
    (next: boolean) => {
      if (next) return;
      // Internal close (duration expiry, ESC, Close button)
      softClose(null);
    },
    [softClose],
  );

  /* The primitive closes its highest layer, which can be an older or a
     non-dismissible toast. Take over so the queue decides. */
  const handleEscapeKeyDown = useCallback(
    (event: KeyboardEvent) => {
      if (event.defaultPrevented) return;
      event.preventDefault();
      const focused = (event.target as Element | null)?.closest?.("[data-toast-id]");
      onEscape(focused?.getAttribute("data-toast-id") ?? undefined);
    },
    [onEscape],
  );

  /* Without an exit animation the element unmounts and no animationend follows. */
  useEffect(() => {
    if (open) return;
    const timer = window.setTimeout(() => {
      if (!rootRef.current) toastStore.remove(toast.id);
    });
    return () => window.clearTimeout(timer);
  }, [open, toast.id]);

  const handleAnimationEnd = useCallback(
    (event: ReactAnimationEvent<HTMLLIElement>) => {
      if (event.target !== rootRef.current) return;
      if (event.animationName === "vds-toast-arrive") setArrived(true);
      if (!EXIT_ANIMATION_NAMES.has(event.animationName)) return;
      toastStore.remove(toast.id);
    },
    [toast.id],
  );

  /* Only react to the primitive's hover/focus pause when pauseMode === "hover".
     In press mode, the primitive still fires these (we can't disable
     viewport-level pause) but we deliberately ignore them — the RAF only
     pauses on actual pointer-down (isDragging). */
  const handlePause = useCallback(() => {
    if (pauseMode === "hover") setPaused(true);
  }, [pauseMode]);
  const handleResume = useCallback(() => {
    if (pauseMode === "hover") setPaused(false);
  }, [pauseMode]);

  /* If the user switches pauseMode out of "hover" while currently paused, the
     stale paused state would freeze the timer forever. Clear it on change. */
  useEffect(() => {
    if (pauseMode !== "hover") setPaused(false);
  }, [pauseMode]);

  /* ── Custom horizontal drag handlers ── */
  const onPointerDown = useCallback(
    (event: ReactPointerEvent<HTMLLIElement>) => {
      draggedRef.current = false;
      if (!open) return;
      if (event.button !== 0 && event.pointerType === "mouse") return;
      const target = event.target as HTMLElement;
      if (target.closest("button, a, [role='button'], input, textarea, select")) {
        return;
      }
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
      stopSpringRef.current();
      setIsDragging(true);
      // A toast caught on its way back is held where it is.
      dragStartXRef.current = event.clientX - dragX.current.x;
      dragStartYRef.current = event.clientY;
      dragSamplesRef.current = [];
      dragAxisRef.current = null;
    },
    [open],
  );

  const onPointerMove = useCallback(
    (event: ReactPointerEvent<HTMLLIElement>) => {
      if (!isDragging) return;
      const dx = event.clientX - dragStartXRef.current;
      const dy = event.clientY - dragStartYRef.current;

      if (dragAxisRef.current === null) {
        const absX = Math.abs(dx - dragX.current.x);
        const absY = Math.abs(dy);
        if (absX < DRAG_AXIS_LOCK_THRESHOLD && absY < DRAG_AXIS_LOCK_THRESHOLD) {
          return;
        }
        draggedRef.current = true;
        dragAxisRef.current = absX > absY ? "horizontal" : "vertical";
        if (dragAxisRef.current === "vertical") {
          try {
            event.currentTarget.releasePointerCapture(event.pointerId);
          } catch {
            /* ignore */
          }
          setIsDragging(false);
          springBack(0);
          return;
        }
        setArrived(true);
      }

      const samples = dragSamplesRef.current;
      samples.push({ x: dx, t: event.timeStamp });
      while (event.timeStamp - samples[0].t > DRAG_VELOCITY_WINDOW) samples.shift();
      moveTo(toast.dismissible ? dx : rubberBand(dx, DRAG_RUBBER_LIMIT));
    },
    [isDragging, moveTo, springBack, toast.dismissible],
  );

  const endDrag = useCallback(
    (event: ReactPointerEvent<HTMLLIElement>, commit: boolean) => {
      const node = event.currentTarget;
      try {
        node.releasePointerCapture(event.pointerId);
      } catch {
        /* ignore */
      }
      const { x } = dragX.current;
      const first = dragSamplesRef.current[0];
      const last = dragSamplesRef.current.at(-1);
      // px/ms over the last moments; a pause before letting go counts as no flick.
      const velocity =
        first && last && last.t > first.t && event.timeStamp - last.t < DRAG_VELOCITY_WINDOW
          ? (last.x - first.x) / (last.t - first.t)
          : 0;
      const distance = Math.abs(x);
      const flicked =
        distance > DRAG_VELOCITY_MIN_DISTANCE &&
        Math.abs(velocity) > DRAG_DISMISS_VELOCITY;
      const turnedBack = flicked && Math.sign(velocity) !== Math.sign(x);

      setIsDragging(false);
      dragAxisRef.current = null;

      if (commit && toast.dismissible && !turnedBack && (flicked || distance > swipeThreshold)) {
        // Leaves at the speed it was thrown, within the time an exit may take.
        const to = Math.sign(x) * (node.offsetWidth + 48);
        const time = Math.abs(to - x) / Math.max(Math.abs(velocity), 1.5);
        node.style.setProperty("--vds-toast-swipe-to", `${to}px`);
        node.style.setProperty("--vds-toast-swipe-duration", `${Math.min(200, Math.max(120, time))}ms`);
        softClose(x > 0 ? "right" : "left");
      } else {
        springBack(toast.dismissible ? velocity : 0);
      }
    },
    [softClose, springBack, swipeThreshold, toast.dismissible],
  );

  const onPointerUp = useCallback(
    (event: ReactPointerEvent<HTMLLIElement>) => {
      if (!isDragging) return;
      endDrag(event, true);
    },
    [isDragging, endDrag],
  );

  const onPointerCancel = useCallback(
    (event: ReactPointerEvent<HTMLLIElement>) => {
      if (!isDragging) return;
      endDrag(event, false);
    },
    [isDragging, endDrag],
  );

  const stackStyle = useMemo<CSSProperties>(() => {
    const vars: Record<string, string | number | undefined> = {
      "--vds-toast-y": `${offset}px`,
      "--vds-toast-scale": expanded ? 1 : computeScale(index),
      "--vds-toast-opacity": hidden ? 0 : expanded ? 1 : computeOpacity(index),
      "--vds-toast-height": height === undefined ? undefined : `${height}px`,
      zIndex: 1000 - index,
    };
    return vars as CSSProperties;
  }, [offset, index, expanded, hidden, height]);

  const showProgressRing =
    open &&
    toast.duration > 0 &&
    progress > 0 &&
    progress < 100 &&
    toast.dismissible &&
    !isDragging;

  const rootClassName = cn(
    "vds-toast",
    `vds-toast--${toast.type}`,
    index > 0 && "vds-toast--stacked",
    hasActions && "vds-toast--has-actions",
  );

  return (
    <ToastPrimitive.Root
      ref={rootRef}
      /* Only problems interrupt a screen reader. */
      type={toast.type === "error" || toast.type === "warning" ? "foreground" : "background"}
      className={rootClassName}
      style={stackStyle}
      /* Always Infinity — our RAF owns the countdown and dismiss. Leaving
         the primitive to also run a timer would double-fire close and desync
         with the progress ring under press/hover pause modes. */
      duration={Number.POSITIVE_INFINITY}
      open={open}
      onOpenChange={handleOpenChange}
      onEscapeKeyDown={handleEscapeKeyDown}
      onPause={handlePause}
      onResume={handleResume}
      onSwipeStart={(e) => e.preventDefault()}
      onSwipeMove={(e) => e.preventDefault()}
      onSwipeCancel={(e) => e.preventDefault()}
      onSwipeEnd={(e) => e.preventDefault()}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerCancel}
      onAnimationEnd={handleAnimationEnd}
      data-toast-id={toast.id}
      onClick={(event) => {
        // The end of a drag is not a tap on the stack.
        if (draggedRef.current) event.stopPropagation();
      }}
      data-type={toast.type}
      data-index={index}
      data-expanded={expanded || undefined}
      data-has-actions={hasActions || undefined}
      data-hidden={hidden || undefined}
      data-arrived={arrived || undefined}
      data-from-back={fromBack || undefined}
      data-dragging={isDragging || undefined}
      data-swipe-exit={swipeExit ?? undefined}
    >
      <div ref={contentRef} className="vds-toast__content">
        {showIcon && (customIconProvided || Icon) && (
          <div className="vds-toast__icon">
            {customIconProvided ? toast.icon : Icon ? <Icon /> : null}
          </div>
        )}

        <div
          className="vds-toast__text"
          aria-live={updatesInPlace ? "polite" : undefined}
          aria-atomic={updatesInPlace || undefined}
        >
          {toast.title !== undefined && toast.title !== null && (
            <ToastPrimitive.Title dir="auto" className="vds-toast__title vds-bidi">
              {toast.title}
            </ToastPrimitive.Title>
          )}
          {toast.description !== undefined && toast.description !== null && (
            <ToastPrimitive.Description dir="auto" className="vds-toast__description vds-bidi">
              {toast.description}
            </ToastPrimitive.Description>
          )}
          {hasActions && (
            <div className="vds-toast__actions">
              {toast.action && (
                <ActionBtn
                  action={toast.action}
                  toastId={toast.id}
                  dataSlot="single"
                  defaultVariant="ghost"
                  onCloseSoft={() => softClose(null)}
                />
              )}
              {toast.actions?.primary && (
                <ActionBtn
                  action={toast.actions.primary}
                  toastId={toast.id}
                  dataSlot="primary"
                  defaultVariant="primary"
                  onCloseSoft={() => softClose(null)}
                />
              )}
              {toast.actions?.secondary && (
                <ActionBtn
                  action={toast.actions.secondary}
                  toastId={toast.id}
                  dataSlot="secondary"
                  defaultVariant="ghost"
                  onCloseSoft={() => softClose(null)}
                />
              )}
            </div>
          )}
        </div>

        {toast.dismissible && (
          <div className="vds-toast__close-container">
            {showProgressRing && (
              <svg
                className="vds-toast__progress-ring"
                width={24}
                height={24}
                viewBox="0 0 24 24"
                aria-hidden
                focusable={false}
              >
                <circle
                  className="vds-toast__progress-ring-bg"
                  cx={12}
                  cy={12}
                  r={10}
                  fill="none"
                  strokeWidth={2}
                />
                <circle
                  className="vds-toast__progress-ring-progress"
                  cx={12}
                  cy={12}
                  r={10}
                  fill="none"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeDasharray={PROGRESS_RING_CIRCUMFERENCE}
                  strokeDashoffset={
                    (PROGRESS_RING_CIRCUMFERENCE * (100 - progress)) / 100
                  }
                  transform="rotate(-90 12 12)"
                />
              </svg>
            )}
            <ToastPrimitive.Close
              className="vds-toast__close"
              aria-label={closeLabel}
              onPointerDown={(e) => e.stopPropagation()}
              onClick={() => softClose(null)}
            >
              <CloseIcon />
            </ToastPrimitive.Close>
          </div>
        )}
      </div>
    </ToastPrimitive.Root>
  );
});
