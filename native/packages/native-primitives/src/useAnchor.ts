import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useWindowDimensions, type LayoutChangeEvent, type ViewStyle } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import { useDirection, usePortalOrigin } from "@virtari-packages/native-core";
import type { ViewRef } from "@virtari-packages/native-utils";
import { useKeyboardInset } from "./useKeyboard";

export type AnchorSide = "top" | "bottom" | "start" | "end";
export type AnchorAlign = "start" | "center" | "end";
export interface AnchorBox { x: number; y: number; width: number; height: number }

export interface AnchorOptions {
  open: boolean;
  side?: AnchorSide;
  align?: AnchorAlign;
  /** Space between trigger and content. Default 6. */
  sideOffset?: number;
  alignOffset?: number;
  /** Space kept to the screen edge. Default 12. */
  collisionPadding?: number;
  /** Content is at least as wide as the trigger. */
  matchWidth?: boolean;
  /** Anchor to this box, in window coordinates, instead of the trigger. For context menus. */
  point?: AnchorBox | null;
}

export interface Anchor {
  /** Attach to the trigger. */
  triggerRef: { current: ViewRef | null };
  /** Attach to the content box, which must be absolutely positioned. */
  onContentLayout: (event: LayoutChangeEvent) => void;
  /** Position, size limits and `transformOrigin` at the trigger. Invisible until measured. */
  style: ViewStyle;
  /** True once placed. Pass it to `usePresence({ ready })`. */
  ready: boolean;
  /** Where it ended up after flipping. */
  side: AnchorSide;
  /** Offset of the trigger's centre along the content edge, for an arrow. */
  arrow: number;
  /** Call when the trigger may have moved. */
  update: () => void;
  /** Most room there is above or below the trigger, whichever side it ends up on. 0 until measured. */
  room: number;
}

/** Places floating content next to a trigger. It flips when there is no room and stays inside the safe area, above the keyboard. */
export function useAnchor({ open, side = "bottom", align = "start", sideOffset = 6, alignOffset = 0, collisionPadding = 12, matchWidth = false, point }: AnchorOptions): Anchor {
  const triggerRef = useRef<ViewRef | null>(null);
  const origin = usePortalOrigin();
  const insets = useSafeAreaInsets();
  const rtl = useDirection() === "rtl";
  const [anchor, setAnchor] = useState<AnchorBox | null>(null);
  const [host, setHost] = useState({ width: 0, height: 0 });
  const [content, setContent] = useState<{ width: number; height: number } | null>(null);
  const window = useWindowDimensions();
  const { inset: keyboard } = useKeyboardInset(open);

  const update = useCallback(() => {
    void origin().then((base) => {
      setHost((now) => (now.width === base.width && now.height === base.height ? now : { width: base.width, height: base.height }));
      const place = (next: AnchorBox) => setAnchor((now) => (now && now.x === next.x && now.y === next.y && now.width === next.width && now.height === next.height ? now : next));
      if (point) { place({ ...point, x: point.x - base.x, y: point.y - base.y }); return; }
      triggerRef.current?.measureInWindow((x, y, width, height) => place({ x: x - base.x, y: y - base.y, width, height }));
    });
  }, [origin, point]);

  useEffect(() => {
    if (!open) { setAnchor(null); setContent(null); }
  }, [open]);

  // A turned device, a resized window or a keyboard moves the trigger. The new layout lands a little after the numbers.
  useEffect(() => {
    if (!open) return;
    update();
    const settled = setTimeout(update, 250);
    return () => clearTimeout(settled);
  }, [open, update, window.width, window.height, keyboard]);

  const onContentLayout = useCallback((event: LayoutChangeEvent) => {
    const { width, height } = event.nativeEvent.layout;
    setContent((now) => (now && Math.abs(now.width - width) < 0.5 && Math.abs(now.height - height) < 0.5 ? now : { width, height }));
  }, []);

  return useMemo<Anchor>(() => {
    const base = { triggerRef, onContentLayout, update };
    if (!anchor || !host.width) return { ...base, ready: false, side, arrow: 0, room: 0, style: { position: "absolute", opacity: 0 } };
    const room = {
      left: collisionPadding + insets.left,
      top: collisionPadding + insets.top,
      right: host.width - collisionPadding - insets.right,
      bottom: host.height - collisionPadding - Math.max(insets.bottom, keyboard),
    };
    const size = content ?? { width: 0, height: 0 };
    const free = {
      top: anchor.y - sideOffset - room.top,
      bottom: room.bottom - (anchor.y + anchor.height + sideOffset),
      left: anchor.x - sideOffset - room.left,
      right: room.right - (anchor.x + anchor.width + sideOffset),
    };
    const wanted = side === "start" ? (rtl ? "right" : "left") : side === "end" ? (rtl ? "left" : "right") : side;
    // Beside a trigger in the middle of a phone there is often no room on either side, so it goes above or below.
    const cramped = (wanted === "left" || wanted === "right") && Math.max(free.left, free.right) < size.width;
    const physical = cramped ? (free.bottom >= size.height || free.bottom >= free.top ? "bottom" : "top") : wanted;
    const vertical = physical === "top" || physical === "bottom";
    const opposite = { top: "bottom", bottom: "top", left: "right", right: "left" } as const;
    const need = vertical ? size.height : size.width;
    const placed = free[physical] < need && free[opposite[physical]] > free[physical] ? opposite[physical] : physical;
    const clamp = (value: number, low: number, high: number) => Math.max(low, Math.min(value, Math.max(low, high)));

    const width = matchWidth ? Math.max(size.width, anchor.width) : size.width;
    let left: number, top: number;
    if (vertical) {
      const atStart = (align === "start") !== rtl;
      left = align === "center" ? anchor.x + (anchor.width - width) / 2 : atStart ? anchor.x + alignOffset : anchor.x + anchor.width - width - alignOffset;
      left = clamp(left, room.left, room.right - width);
      top = placed === "bottom" ? anchor.y + anchor.height + sideOffset : anchor.y - sideOffset - size.height;
    } else {
      top = align === "center" ? anchor.y + (anchor.height - size.height) / 2 : align === "start" ? anchor.y + alignOffset : anchor.y + anchor.height - size.height - alignOffset;
      top = clamp(top, room.top, room.bottom - size.height);
      left = placed === "right" ? anchor.x + anchor.width + sideOffset : anchor.x - sideOffset - size.width;
    }
    const centre = vertical ? anchor.x + anchor.width / 2 - left : anchor.y + anchor.height / 2 - top;
    const along = vertical ? width : size.height;
    const arrow = clamp(centre, 16, along - 16);
    const edge = placed === "bottom" ? 0 : placed === "top" ? size.height : placed === "right" ? 0 : size.width;
    const ready = content !== null;
    return {
      ...base,
      ready,
      room: Math.max(0, vertical ? Math.max(free.top, free.bottom) : room.bottom - room.top),
      side: placed === "left" ? (rtl ? "end" : "start") : placed === "right" ? (rtl ? "start" : "end") : placed,
      arrow,
      style: {
        position: "absolute",
        // Written as a start offset, because left and right swap in a right-to-left tree.
        start: rtl ? host.width - left - width : left,
        top,
        ...(matchWidth ? { minWidth: Math.min(anchor.width, room.right - room.left) } : null),
        maxWidth: room.right - room.left,
        maxHeight: Math.max(96, vertical ? free[placed as "top" | "bottom"] : room.bottom - room.top),
        transformOrigin: vertical ? [arrow, edge, 0] : [edge, arrow, 0],
        ...(ready ? null : { opacity: 0 }),
      },
    };
  }, [anchor, content, host, keyboard, insets, side, align, sideOffset, alignOffset, collisionPadding, matchWidth, rtl, onContentLayout, update]);
}
