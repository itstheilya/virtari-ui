import { useLayoutEffect } from "react";
import type { SurfaceChoice } from "../App";
import { GLASS } from "../site/surfaces";

/** Longest wait for the glass, in ms: on a slow machine the page is worth more than its first frame. */
const PATIENCE = 1500;
/** Glass looks at the page again shortly after the picture behind it has changed, and is drawn a frame or two later. */
const LOOK_AGAIN = 180;
/** A page that has no glass on it by now has none. */
const NO_GLASS = 300;

const inView = (element: Element) => {
  const box = element.getBoundingClientRect();
  return box.width > 0 && box.bottom > 0 && box.top < innerHeight;
};

/**
 * Stands at the end of a page and says when it can be shown. In the glass styles that is once the picture and the
 * glass in view are drawn, so nobody sees a page first and its glass later. In the others it is at once.
 */
export function Arrived({ page, surfaceStyle, onArrive }: { page: string; surfaceStyle: SurfaceChoice; onArrive: (page: string) => void }) {
  useLayoutEffect(() => {
    if (!GLASS.has(surfaceStyle)) { onArrive(page); return; }
    const start = performance.now();
    let changed = start, ready = 0, frame = 0;
    const pictured = () => { changed = performance.now(); };
    const look = () => {
      const now = performance.now();
      const within = (selector: string) => [...document.querySelectorAll(`.page-wait ~ * ${selector}`)].filter(inView);
      const pictures = within(".vds-shader__art").every(art => art.hasAttribute("data-ready"));
      const glass = surfaceStyle === "glass" ? [] : within("[data-vds-glass], [data-vds-glass-still]:not([data-vds-glass-still=bar], [data-vds-glass-still=pane])");
      const drawn = glass.filter(part => part.hasAttribute("data-vds-glass-ready")).length;
      if (drawn !== ready) { ready = drawn; changed = now; }
      const settled = surfaceStyle === "glass" || (glass.length ? drawn === glass.length && now - changed > LOOK_AGAIN : now - start > NO_GLASS);
      if ((pictures && settled) || now - start > PATIENCE) onArrive(page);
      else frame = requestAnimationFrame(look);
    };
    document.addEventListener("vds-picture", pictured);
    frame = requestAnimationFrame(look);
    return () => { cancelAnimationFrame(frame); document.removeEventListener("vds-picture", pictured); };
    // Only a new page waits. A change of style while a page is open is seen as it happens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, onArrive]);
  return null;
}
