import { useContext, useLayoutEffect, useRef, type RefObject } from "react";
import type { FloatingContext } from "@floating-ui/react";
import { NavPanelContext, type NavPanelRecord, type NavSubmenuContextValue } from "./context";

/** A panel closed this recently (ms) still hands its shape on. */
const RECENT = 300;

const listOf = (el: HTMLElement | null) => el?.closest(".vds-nav__list") ?? null;

/**
 * Where a popover panel comes from. The first one grows out of its trigger;
 * the next one in the same list takes the place and size of the panel before
 * it and changes from there, and that panel goes at once. A panel opened from
 * inside another (a nested flyout) leaves its parent alone.
 */
export function usePanelMotion(panelRef: RefObject<HTMLElement | null>, ctx: NavSubmenuContextValue) {
  const record = useContext(NavPanelContext);
  const { open, triggerRef } = ctx;
  const ready = open && !!ctx.floating?.isPositioned;
  // Closed as if the pointer had left: focus must not go back to a trigger the
  // user has moved on from, where it would open the panel again.
  const close = useRef(() => {});
  close.current = () =>
    (ctx.floating?.context as FloatingContext | undefined)?.onOpenChange(false, new MouseEvent("mouseleave"), "hover");

  useLayoutEffect(() => {
    const panel = panelRef.current;
    const trigger = triggerRef.current;
    if (!ready || !panel || !record) return;

    const before = record.current;
    const sibling = before && before.trigger !== trigger && listOf(before.trigger) === listOf(trigger) ? before : null;
    const from =
      sibling?.panel?.getBoundingClientRect() ??
      (sibling && performance.now() - sibling.closedAt < RECENT ? sibling.box : null);

    // Its own box without the entrance: that only scales and shifts it.
    panel.dataset.motion = "measure";
    const box = panel.getBoundingClientRect();
    const { style } = panel;
    if (from) {
      style.setProperty("--_panel-x", `${from.left - box.left}px`);
      style.setProperty("--_panel-y", `${from.top - box.top}px`);
      style.setProperty("--_panel-right", `${Math.max(0, box.width - from.width)}px`);
      style.setProperty("--_panel-bottom", `${Math.max(0, box.height - from.height)}px`);
      style.setProperty("--_panel-side", String(Math.sign(box.left - from.left || box.top - from.top)));
      panel.dataset.motion = "morph";
    } else {
      const at = trigger?.getBoundingClientRect();
      if (at) {
        const x = Math.min(box.width, Math.max(0, at.left + at.width / 2 - box.left));
        const y = Math.min(box.height, Math.max(0, at.top + at.height / 2 - box.top));
        style.transformOrigin = `${x}px ${y}px`;
      }
      panel.dataset.motion = "grow";
    }

    const mine: NavPanelRecord = { trigger, panel, box: null, closedAt: 0, close: () => close.current() };
    record.current = mine;
    if (sibling?.panel) {
      sibling.panel.style.visibility = "hidden";
      sibling.close();
    }
    return () => {
      mine.box = panel.getBoundingClientRect();
      mine.closedAt = performance.now();
      mine.panel = null;
    };
  }, [ready, panelRef, record, triggerRef]);
}
