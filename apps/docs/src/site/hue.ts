import { useSyncExternalStore } from "react";
import { clearBrand, paintBrand, paintLive, tokenHue } from "./brand";

const landing = () => document.querySelector<HTMLElement>(".landing");
const listeners = new Set<() => void>();
let chosen = 0, turning = false;

/** Marks the parts of the page that are in view: they follow the turn. */
function watch() {
  for (const part of landing()?.children ?? []) {
    const box = part.getBoundingClientRect();
    part.toggleAttribute("data-live", part.hasAttribute("data-theme") && box.bottom > 0 && box.top < innerHeight);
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
  /** Colors the parts in view, on every frame of a turn. */
  turn(hue: number) { live(true); paintLive(hue); },
  /** Colors the whole page once the ring rests. The shaders and the hero read their colors again when `data-brand` changes. */
  rest(hue: number) { landing()?.setAttribute("data-brand", String(hue)); paintBrand(hue); live(false); },
};

const subscribe = (listener: () => void) => { listeners.add(listener); return () => { listeners.delete(listener); }; };
/** The hue that was chosen. It changes once per turn. */
export const useChosenHue = () => useSyncExternalStore(subscribe, () => chosen);
