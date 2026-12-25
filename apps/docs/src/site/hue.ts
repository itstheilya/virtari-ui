import { useSyncExternalStore } from "react";
import { clearBrand, paintBrand, paintLive, tokenHue } from "./brand";

const landing = () => document.querySelector<HTMLElement>(".landing");
const listeners = new Set<() => void>();
let chosen = 0, turning = false, next = 0;
/**
 * A new color restyles every part in view, which is more than a frame's work on a small computer. So the page follows
 * the ring every `least` ms, and where two frames took longer than `frames` ms it waits `share` times the delay more,
 * up to `most`. The ring keeps its own frames.
 */
const PACE = { least: 32, most: 240, share: 4, frames: 34 };
/** A part with less than this in view (px) waits until the ring rests. */
const SLIVER = 48;

/** Marks the parts of the page that are in view: they follow the turn. */
function watch() {
  for (const part of landing()?.children ?? []) {
    const box = part.getBoundingClientRect();
    part.toggleAttribute("data-live", part.hasAttribute("data-theme") && box.bottom > SLIVER && box.top < innerHeight - SLIVER);
  }
}
/* A page that scrolls while the ring still turns brings other parts into view. */
function live(on: boolean) {
  if (on === turning) return;
  turning = on;
  if (on) { watch(); window.addEventListener("scroll", watch, { passive: true }); return; }
  window.removeEventListener("scroll", watch);
  for (const part of landing()?.children ?? []) part.removeAttribute("data-live");
}

/** The brand hue of the landing. A turn of the color ring writes styles only; React hears the choice once. */
export const brandHue = {
  /** The installed brand, read before the page is drawn. */
  reset() { live(false); clearBrand(); chosen = tokenHue(); },
  choose(hue: number) { chosen = hue; listeners.forEach(listener => listener()); },
  /** Colors the parts in view while the ring turns. */
  turn(hue: number) {
    const now = performance.now();
    if (now < next) return;
    next = now + PACE.most;
    live(true);
    paintLive(hue);
    requestAnimationFrame(() => requestAnimationFrame(() => {
      const late = Math.max(0, performance.now() - now - PACE.frames);
      next = now + Math.min(PACE.most, PACE.least + late * PACE.share);
    }));
  },
  /** Colors the whole page once the ring rests. The shaders and the hero read their colors again when `data-brand` changes. */
  rest(hue: number) { landing()?.setAttribute("data-brand", String(hue)); paintBrand(hue); live(false); },
};

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
/** The hue that was chosen. It changes once per turn. */
export const useChosenHue = () => useSyncExternalStore(subscribe, () => chosen);
