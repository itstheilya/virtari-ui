import { useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type RefObject } from "react";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import type { SurfaceStyle } from "../App";
import { IconBookmark, IconHome, IconMessageCircle, IconTicket } from "@virtari-packages/react-icons";
import { Backdrop } from "./Backdrop";
import { useBrand } from "./brand";
import { Liquid as Engine, type Wake } from "./liquid";
import { StageApp, type StageState } from "./StageApp";
import { SURFACES } from "./surfaces";
import { useSite } from "./useSite";

/* Five tiles share a 288 px row on the smallest phone, so the longest name has a short form there. */
const SHORT: Partial<Record<SurfaceStyle, [en: string, fa: string]>> = { "liquid-glass": ["Liquid", "مایع"] };
const NUDGE_WAIT = 2000;
const order = (mode: SurfaceStyle) => SURFACES.findIndex(surface => surface.id === mode);

type Drag = { id: number; side: number; flying: boolean; x: number; last: number; height: number; held: boolean; moved: boolean; trail: [time: number, x: number][] };

type LiquidProps = {
  mode: SurfaceStyle;
  onMode: (mode: SurfaceStyle) => void;
  dark: boolean;
  persian: boolean;
  state: StageState;
  /** Receives the numbers the light behind the seam is drawn from; read `current` each frame. */
  wake?: RefObject<Wake | null>;
};

/** The five surface modes as one row: the open one is the app, the others stand closed beside it,
 *  and the seam between two of them can be pulled like liquid to open the next. */
export function Liquid({ mode, onMode, dark, persian, state, wake }: LiquidProps) {
  const { say, pick } = useSite();
  const brand = useBrand();
  const theme = dark ? "dark" : "light";
  const id = useId();
  const index = order(mode);
  const [compact, setCompact] = useState(false);
  const [busy, setBusy] = useState(false);
  /* Panels whose app is mounted besides the open one: a neighbour being pulled in, or the one just left. */
  const [extra, setExtra] = useState<number[]>([]);
  const root = useRef<HTMLDivElement>(null);
  const panels = useRef<(HTMLDivElement | null)[]>([]);
  const faces = useRef<(HTMLElement | null)[]>([]);
  const apps = useRef<(HTMLDivElement | null)[]>([]);
  const grips = useRef<(HTMLDivElement | null)[]>([]);
  const pills = useRef<(SVGPathElement | null)[]>([]);
  const ring = useRef<SVGPathElement>(null);
  const engine = useRef<Engine | null>(null);
  const drag = useRef<Drag | null>(null);

  useLayoutEffect(() => {
    const made = new Engine(
      { root: root.current!, panels: panels.current as HTMLElement[], faces: faces.current as HTMLElement[], apps: apps.current, grips: grips.current, pills: pills.current as SVGPathElement[], ring: ring.current!, well: root.current!.querySelector<HTMLElement>(":scope > .backdrop") },
      { onCompact: setCompact, onNeed: need, onBusy: () => setBusy(true), onRest: () => { setBusy(false); setExtra(now => (now.length ? [] : now)); } },
      index,
    );
    engine.current = made;
    if (wake) wake.current = made.wake;
    const calm = matchMedia("(prefers-reduced-motion: reduce)");
    const still = () => { made.calm = calm.matches; };
    still();
    calm.addEventListener("change", still);
    made.measure();
    const size = new ResizeObserver(() => made.measure());
    size.observe(root.current!);
    return () => { size.disconnect(); calm.removeEventListener("change", still); made.destroy(); engine.current = null; };
  }, []);

  /* The faces change element between the two layouts, and the app's direction can change its height. */
  useLayoutEffect(() => { engine.current?.measure(); }, [compact, persian]);
  /* An app that has just been mounted is put where the others stand before it is painted. */
  useLayoutEffect(() => { engine.current?.sync(); }, [extra]);

  /* Shows once that the seam moves: a short pull and release, two seconds after the window is in view.
     A press or a key anywhere cancels it for good; scrolling does not, since that is how the window comes into view,
     but a scroll or a touch while it plays lets go of the seam. */
  useEffect(() => {
    const node = root.current!;
    let timer = 0;
    const watch = new IntersectionObserver(([entry]) => {
      window.clearTimeout(timer);
      if (entry.isIntersecting) timer = window.setTimeout(() => { if (!document.hidden) engine.current?.nudge(); end(); }, NUDGE_WAIT);
    }, { threshold: 0.55 });
    const halt = () => engine.current?.stopScript();
    const end = () => { window.clearTimeout(timer); watch.disconnect(); firm.forEach(name => window.removeEventListener(name, stop, true)); };
    const stop = () => { end(); halt(); soft.forEach(name => window.removeEventListener(name, halt, true)); };
    const firm = ["pointerdown", "keydown"] as const, soft = ["wheel", "touchstart"] as const;
    watch.observe(node);
    firm.forEach(name => window.addEventListener(name, stop, { capture: true, passive: true }));
    soft.forEach(name => window.addEventListener(name, halt, { capture: true, passive: true }));
    return stop;
  }, []);

  /* Bends the picture at the glass edges. Fine pointers only: the library skips phones to save battery.
     Not while the row moves: the lenses would be recomputed every frame. */
  useEffect(() => {
    if (mode !== "liquid-glass" || busy) return;
    let stop: (() => void) | undefined;
    let left = false;
    void import("./refraction").then(({ enableLiquidGlass }) => { if (!left && apps.current[index]) stop = enableLiquidGlass(apps.current[index]!); });
    return () => { left = true; stop?.(); };
  }, [mode, busy, index]);

  function need(panel: number) {
    if (panel >= 0 && panel < SURFACES.length) setExtra(now => (now.includes(panel) ? now : [...now, panel]));
  }
  function choose(next: number, height = 0.5) {
    if (next === index || next < 0 || next >= SURFACES.length) return;
    setExtra(now => [...now, index]);
    engine.current?.show(next, height);
    onMode(SURFACES[next].id);
  }

  /* Not read from computed style: with container queries in the window that would lay it out on every pointer move. */
  const turn = () => engine.current?.turn ?? 1;
  const heightOf = (clientY: number) => { const box = root.current!.getBoundingClientRect(); return (clientY - box.top) / box.height; };

  function keys(event: KeyboardEvent) {
    const step = event.key === "ArrowRight" ? turn() : event.key === "ArrowLeft" ? -turn() : event.key === "ArrowDown" ? 1 : event.key === "ArrowUp" ? -1 : 0;
    const next = event.key === "Home" ? 0 : event.key === "End" ? SURFACES.length - 1 : step ? (index + step + SURFACES.length) % SURFACES.length : -1;
    if (next < 0) return;
    event.preventDefault();
    choose(next);
    faces.current[next]?.parentElement?.focus();
  }

  /* Pulling a seam. It is taken at the first touch, so there is no stretch of travel in which nothing answers.
     A touch that turns out to scroll the page is cancelled by the browser, and the seam goes back. */
  function down(side: number, event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "mouse" && event.button !== 0) return;
    const liquid = engine.current;
    if (!liquid) return;
    const now: Drag = { id: event.pointerId, side, flying: liquid.moving, x: event.clientX, last: event.clientX, height: heightOf(event.clientY), held: false, moved: false, trail: [[event.timeStamp, event.clientX]] };
    drag.current = now;
    if (event.pointerType !== "touch") event.preventDefault();
    now.held = liquid.hold(side, now.height, event.pointerType === "touch");
    /* Capture can be refused (the pointer may be gone already); the pull then ends when it leaves the strip. */
    if (now.held) try { event.currentTarget.setPointerCapture(event.pointerId); } catch { /* keep going without capture */ }
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const now = drag.current;
    if (!now || now.id !== event.pointerId || !now.held) return;
    if (Math.abs(event.clientX - now.x) > 3) now.moved = true;
    engine.current?.pull((event.clientX - now.last) * turn());
    now.last = event.clientX;
    now.trail.push([event.timeStamp, event.clientX]);
    if (now.trail.length > 6) now.trail.shift();
  }
  function up(event: PointerEvent<HTMLDivElement>, cancelled = false) {
    const now = drag.current;
    if (!now || now.id !== event.pointerId) return;
    drag.current = null;
    const liquid = engine.current!;
    if (now.held && now.moved && !cancelled) {
      /* The speed of the last moves, not diluted by the wait for the release; a hand that stopped first has none. */
      const end = now.trail[now.trail.length - 1], first = now.trail.find(([time]) => end[0] - time < 80) ?? end;
      const lapse = (end[0] - first[0]) / 1000;
      const speed = lapse > 0.004 && event.timeStamp - end[0] < 60 ? ((end[1] - first[1]) / lapse) * turn() : 0;
      const opened = liquid.drop(speed);
      if (opened !== null) { setExtra(list => [...list, index]); onMode(SURFACES[opened].id); }
      return;
    }
    if (now.held) liquid.drop(0, true);
    /* A tap: on a phone the sliver is the neighbour, so it opens; on a desktop the seam only trembles.
       A seam caught on its way and let go again just goes on. */
    if (cancelled || now.flying) { /* nothing more */ }
    else if (compact) choose(index + (now.side === 0 ? -1 : 1), now.height);
    else liquid.pluck(now.side, now.height);
  }

  return (
    <>
      {compact && (
        <div className="stage-bar">
          <SegmentedControl className="stage-modes" fullWidth value={mode} onValueChange={value => choose(order(value as SurfaceStyle))} aria-label={say("Surface mode of the interface below", "سبک سطح رابط زیر")}>
            {SURFACES.map(surface => (
              <SegmentedControlItem key={surface.id} value={surface.id} icon={<i className="mode-swatch" data-surface-style={surface.id} />} aria-label={pick(surface.name)}>
                <span className="mode-name">{pick(SHORT[surface.id] ?? surface.name)}</span>
              </SegmentedControlItem>
            ))}
          </SegmentedControl>
        </div>
      )}
      <div ref={root} className="liquid" data-theme={theme} data-surface-style="glass" data-compact={compact || undefined} style={brand[theme]}>
        <Backdrop name="wake" wake={() => engine.current?.wake ?? {}} moving={extra.length > 0} />
        {!compact && <div role="tablist" aria-label={say("Surface mode of the interface", "سبک سطح رابط")} aria-owns={SURFACES.map((_, i) => `${id}-tab-${i}`).join(" ")} />}
        {SURFACES.map((surface, i) => {
          const open = i === index, glass = surface.id === "glass" || surface.id === "liquid-glass";
          const face = <span ref={node => { faces.current[i] = node; }} className="liquid-face-in"><span className="liquid-card"><span className="liquid-name">{pick(surface.name)}</span><span className="liquid-rail"><IconHome size={18} /><IconTicket size={18} /><IconBookmark size={18} /><IconMessageCircle size={18} /></span></span></span>;
          return (
            <div key={surface.id} ref={node => { panels.current[i] = node; }} className="liquid-panel" data-open={open || undefined}
              data-theme={theme} data-surface-style={surface.id} style={brand[theme]}>
              {compact
                ? <span className="liquid-face" aria-hidden="true">{face}</span>
                : <button type="button" className="liquid-face" role="tab" id={`${id}-tab-${i}`} aria-selected={open} aria-controls={open ? `${id}-app` : undefined}
                    tabIndex={open ? 0 : -1} onKeyDown={keys} onFocus={event => engine.current?.ring(event.currentTarget.matches(":focus-visible"))} onBlur={() => engine.current?.ring(false)} onClick={event => choose(i, heightOf(event.clientY || root.current!.getBoundingClientRect().top + root.current!.clientHeight / 2))}>{face}</button>}
              {(open || extra.includes(i)) && (
                <div ref={node => { apps.current[i] = node; }} className="liquid-app" id={open ? `${id}-app` : undefined} inert={!open}
                  role={open ? (compact ? "group" : "tabpanel") : undefined} aria-label={open && compact ? pick(surface.name) : undefined} aria-labelledby={open && !compact ? `${id}-tab-${i}` : undefined}
                  dir={persian ? "rtl" : "ltr"} lang={persian ? "fa" : "en"}>
                  {glass && <Backdrop name="glass" />}
                  <StageApp persian={persian} state={state} />
                </div>
              )}
            </div>
          );
        })}
        <svg className="liquid-ink" aria-hidden="true">
          <path ref={ring} className="liquid-ring" />
          {SURFACES.slice(1).map((surface, seam) => <path key={surface.id} ref={node => { pills.current[seam] = node; }} className="liquid-pill" />)}
        </svg>
        {[0, 1].map(side => (
          <div key={side} ref={node => { grips.current[side] = node; }} className="liquid-grip" aria-hidden="true"
            onPointerDown={event => down(side, event)} onPointerMove={move} onPointerUp={event => up(event)} onPointerCancel={event => up(event, true)} />
        ))}
      </div>
    </>
  );
}
