import { useEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@virtari-packages/react-button";
import { Label } from "@virtari-packages/react-label";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Switch } from "@virtari-packages/react-switch";
import type { SurfaceStyle } from "../App";
import { Backdrop } from "./Backdrop";
import { useBrand } from "./brand";
import { StageApp } from "./StageApp";
import { SURFACES } from "./surfaces";
import { useSite } from "./useSite";

/* Five tiles share a 288 px row on the smallest phone, so the longest name has a short form there. */
const SHORT: Partial<Record<SurfaceStyle, [en: string, fa: string]>> = { "liquid-glass": ["Liquid", "مایع"] };
const TOUR_WAIT = 2200;
const TOUR_STEP = 2400;
const order = (mode: SurfaceStyle) => SURFACES.findIndex(surface => surface.id === mode);
const calm = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

type StageProps = { dark: boolean; worn: SurfaceStyle; onWear: (style: SurfaceStyle) => void };

/** One interface and the control that changes its surface mode in place. */
export function Stage({ dark, worn, onWear }: StageProps) {
  const { say, pick, fa } = useSite();
  const brand = useBrand();
  const theme = dark ? "dark" : "light";
  const [mode, setMode] = useState<SurfaceStyle>(worn);
  const [persian, setPersian] = useState(fa);
  const frame = useRef<HTMLDivElement>(null);
  const bar = useRef<HTMLDivElement>(null);
  const current = useRef(mode);
  const info = SURFACES[order(mode)];
  const glass = mode === "glass" || mode === "liquid-glass";
  /* The new mode sweeps over the old one where the browser can hold both pictures;
     elsewhere, and with reduced motion, it simply changes. */
  function change(next: SurfaceStyle) {
    if (next === current.current) return;
    const forwards = order(next) > order(current.current) !== (getComputedStyle(bar.current!).direction === "rtl");
    current.current = next;
    const root = document.documentElement;
    if (!document.startViewTransition || calm()) return setMode(next);
    root.dataset.stageSweep = forwards ? "forth" : "back";
    const transition = document.startViewTransition(() => flushSync(() => setMode(next)));
    void transition.finished.finally(() => { if (current.current === next) delete root.dataset.stageSweep; });
  }

  /* Shows the idea once: the modes take turns until the visitor does anything at all. */
  useEffect(() => {
    if (calm()) return;
    const start = current.current;
    let timer = 0;
    let seen = false;
    const watch = new IntersectionObserver(entries => { seen = entries.some(entry => entry.isIntersecting); });
    watch.observe(bar.current!);
    const events = ["pointerdown", "keydown", "wheel", "touchstart", "scroll"] as const;
    const end = () => { window.clearTimeout(timer); watch.disconnect(); events.forEach(name => window.removeEventListener(name, end, true)); };
    const step = () => {
      if (!seen || document.hidden) return end();
      const next = SURFACES[(order(current.current) + 1) % SURFACES.length].id;
      change(next);
      if (next === start) return end();
      timer = window.setTimeout(step, TOUR_STEP);
    };
    timer = window.setTimeout(step, TOUR_WAIT);
    events.forEach(name => window.addEventListener(name, end, { capture: true, passive: true }));
    return end;
  }, []);

  /* Bends the picture at the glass edges. Fine pointers only: the library skips phones to save battery. */
  useEffect(() => {
    if (mode !== "liquid-glass") return;
    let stop: (() => void) | undefined;
    let left = false;
    void import("./refraction").then(({ enableLiquidGlass }) => { if (!left && frame.current) stop = enableLiquidGlass(frame.current); });
    return () => { left = true; stop?.(); };
  }, [mode]);

  return (
    <div className="stage">
      <div className="stage-bar" ref={bar}>
        <SegmentedControl className="stage-modes" fullWidth value={mode} onValueChange={value => change(value as SurfaceStyle)} aria-label={say("Surface mode of the interface below", "سبک سطح رابط زیر")}>
          {SURFACES.map(surface => (
            <SegmentedControlItem key={surface.id} value={surface.id} icon={<i className="mode-swatch" data-surface-style={surface.id} />} aria-label={pick(surface.name)}
              /* The radio group selects on arrow keys only while the key is still down; a sweep can outlast that. */
              onFocus={event => { if (event.currentTarget.matches(":focus-visible")) change(surface.id); }}>
              <span className="mode-name" data-short={SHORT[surface.id] ? pick(SHORT[surface.id]!) : undefined}><span>{pick(surface.name)}</span></span>
            </SegmentedControlItem>
          ))}
        </SegmentedControl>
      </div>
      <div ref={frame} className="stage-frame" data-theme={theme} data-surface-style={mode} style={brand[theme]}
        dir={persian ? "rtl" : "ltr"} lang={persian ? "fa" : "en"}>
        {glass && <Backdrop name="glass" />}
        <StageApp persian={persian} />
      </div>
      <div className="stage-foot">
        <p aria-live="polite"><strong>{pick(info.name)}.</strong> {pick(info.by)}. {say("Fits", "مناسب")} {pick(info.use).toLocaleLowerCase()}.</p>
        <div className="stage-options">
          <span className="stage-switch"><Label htmlFor="stage-rtl">{say("Right to left", "راست به چپ")}</Label><Switch id="stage-rtl" checked={persian} onCheckedChange={setPersian} /></span>
          <Button size="sm" variant="outline" color="contrast" disabled={worn === mode} onClick={() => onWear(mode)}>{worn === mode ? say("On the whole site", "روی کل سایت") : say("Use on the whole site", "استفاده در کل سایت")}</Button>
        </div>
      </div>
    </div>
  );
}
