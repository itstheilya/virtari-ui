import { createContext } from "react";

/** Physical px, or tabs counted in order: 1.5 is halfway from the second to the third. */
export interface TabsLink {
  /** The list's indicator, for panels that are dragged. */
  indicator: {
    /** `tab` and `next` with the indicator `share` (0-1) of the way between them. */
    pull(tab: HTMLElement, next: HTMLElement | null, share: number): void;
    release(): void;
  } | null;
  /** The sliding panels, for an indicator that is dragged. */
  panels: {
    /** The indicator is `share` of the way from one tab to the next; beyond 0-1 it is pulled past an end. */
    follow(tab: HTMLElement, next: HTMLElement, share: number): void;
    /** It has landed: the panels' own position is true again. */
    land(): void;
  } | null;
}

/** Ties the list and the panels of one Tabs together while either is dragged. */
export const TabsLinkContext = createContext<TabsLink | null>(null);

/** Selects a tab as a click would: once, in both activation modes, `onClick` included. */
export function chooseTab(tab: HTMLElement) {
  tab.dispatchEvent(new MouseEvent("mousedown", { bubbles: true, cancelable: true, button: 0, buttons: 1, view: window }));
  // React renders the change in a microtask queued just before this one. Focus
  // comes after it, or it would select the tab a second time.
  queueMicrotask(() => {
    if (tab.dataset.state === "active") tab.focus({ preventScroll: true });
    tab.click();
  });
}
