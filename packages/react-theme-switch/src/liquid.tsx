import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@virtari-packages/utils";

/**
 * A plain track that says which theme is on, with a plain thumb that holds the
 * sun or the moon. Touched, clicked or dragged, the thumb opens into clear
 * glass, taller than the track, stretches on its way across and closes again.
 * A dragged thumb takes the track, the icon and the words with it, and turns
 * the switch as it crosses the middle.
 *
 * The glass is a drawing, so it looks the same in every browser: the track is
 * cut out under the thumb and drawn again inside it, a little smaller about the
 * thumb's middle, which is what a lens shows. Three numbers place all of it, in
 * the stylesheet: `--_x` (0 light, 1 dark), `--_open` and `--_stretch`.
 */
const WIDTH = 82, HEIGHT = 46;
const TRACK = { x: 6.5, y: 10.5, width: 69, height: 25, rx: 12.5 };
/** How far the thumb travels, in units of the drawing. */
const TRAVEL = 38;
/** A finger that moves less than this is a tap. */
const SLOP = 4;
/** How far past the middle a dragged thumb turns the switch, so that it does not flutter there. */
const PAST = 0.05;

export function Liquid({ id, light, dark, children }: { id: string; light: ReactNode; dark: ReactNode; children: ReactNode }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => (svg.current ? bringToLife(svg.current) : undefined), []);
  const picture = (
    <>
      <rect {...TRACK} fill={`url(#${id}d)`} />
      <rect className="vds-ts-late" {...TRACK} fill={`url(#${id}n)`} />
      <g className="vds-ts-words" fill="var(--_word)" textAnchor="middle" dominantBaseline="central">
        <text className="vds-ts-day-word" x="54.5" y="23.5">{light}</text>
        <text className="vds-ts-night-word" x="27.5" y="23.5">{dark}</text>
      </g>
    </>
  );
  const shade = (name: string, from: string, to: string) => (
    <linearGradient id={`${id}${name}`} x1="0" y1="0" x2="0" y2="1"><stop stopColor={from} /><stop offset="1" stopColor={to} /></linearGradient>
  );
  const rim = (name: string, color: string) => (
    <linearGradient id={`${id}${name}`} x1="0" y1="0" x2="1" y2="1">
      <stop stopColor={color} /><stop offset=".45" stopColor={color} stopOpacity=".3" /><stop offset="1" stopColor={color} stopOpacity=".9" />
    </linearGradient>
  );
  return (
    <svg ref={svg} viewBox={`0 0 ${WIDTH} ${HEIGHT}`} aria-hidden="true">
      <defs>
        {shade("d", "var(--_day-top)", "var(--_day-end)")}
        {shade("n", "var(--_night-top)", "var(--_night-end)")}
        {rim("r", "var(--_rim)")}
        {rim("l", "var(--_glare)")}
        <linearGradient id={`${id}g`} x1="0" y1="0" x2="0" y2="1">
          <stop stopColor="var(--_glare)" stopOpacity=".5" /><stop offset=".26" stopColor="var(--_glare)" stopOpacity=".08" />
          <stop offset=".72" stopColor="var(--_glare)" stopOpacity=".1" /><stop offset="1" stopColor="var(--_glare)" stopOpacity=".8" />
        </linearGradient>
        <radialGradient id={`${id}s`}><stop stopColor="#000" stopOpacity=".24" /><stop offset="1" stopColor="#000" stopOpacity="0" /></radialGradient>
        <clipPath id={`${id}b`}><rect className="vds-ts-lens" /></clipPath>
        <mask id={`${id}h`} maskUnits="userSpaceOnUse" x="-12" y="-6" width={WIDTH + 24} height={HEIGHT + 12}>
          <rect x="-12" y="-6" width={WIDTH + 24} height={HEIGHT + 12} fill="#fff" />
          <rect className="vds-ts-lens" fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${id}h)`}>
        <g className="vds-ts-at"><ellipse className="vds-ts-glass" cx="0" cy="40" rx="27" ry="11" fill={`url(#${id}s)`} /></g>
        {picture}
      </g>
      <g className="vds-ts-glass" clipPath={`url(#${id}b)`}>
        <rect className="vds-ts-lens" fill={`url(#${id}g)`} />
        <g className="vds-ts-seen">{picture}</g>
      </g>
      <rect className="vds-ts-lens vds-ts-thumb" fill="var(--_thumb)" />
      <rect className="vds-ts-lens vds-ts-glass" fill="none" stroke={`url(#${id}l)`} strokeWidth="2.4" clipPath={`url(#${id}b)`} />
      <rect className="vds-ts-lens vds-ts-glass" fill="none" stroke={`url(#${id}r)`} strokeWidth=".7" />
      <g className="vds-ts-at"><g transform="translate(-8 15) scale(.667)" className="vds-ts-icon" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{children}</g></g>
    </svg>
  );
}

/** Moves the thumb on springs while it is held or on its way. At rest it is gone, and the stylesheet places the thumb by the state alone. */
function bringToLife(svg: SVGSVGElement) {
  const button = svg.closest<HTMLButtonElement>("button");
  if (!button) return;
  const goal = () => (button.dataset.state === "checked" ? 1 : 0);
  const x = { at: goal(), speed: 0 }, open = { at: 0, speed: 0 };
  let held = false, frame = 0, last = 0;
  let grab: { id: number; from: number; start: number; dragging: boolean } | null = null;
  let deaf = 0;
  /** The side the switch was last turned to: the state follows a moment later. */
  let side = goal();
  const turnTo = (to: number) => {
    if (to === side) return;
    side = to;
    button.click();
  };

  const spring = (value: typeof x, to: number, stiffness: number, damping: number, seconds: number) => {
    value.speed += (stiffness * (to - value.at) - damping * value.speed) * seconds;
    value.at += value.speed * seconds;
  };
  const rest = () => {
    cancelAnimationFrame(frame);
    frame = 0;
    x.at = goal();
    x.speed = open.at = open.speed = 0;
    for (const name of ["--_x", "--_open", "--_stretch"]) svg.style.removeProperty(name);
  };
  const step = (now: number) => {
    const seconds = Math.min(0.05, (now - last) / 1000 || 0.016);
    last = now;
    const to = goal();
    for (let i = 0; i < 4; i++) {
      if (!grab?.dragging) spring(x, to, 300, 27, seconds / 4);
      const away = !grab?.dragging && Math.abs(to - x.at) > 0.06;
      spring(open, held || away ? 1 : 0, held || away ? 620 : 260, held || away ? 40 : 28, seconds / 4);
    }
    if (!held && Math.abs(open.at) < 0.004 && Math.abs(open.speed) < 0.05 && Math.abs(to - x.at) < 0.002 && Math.abs(x.speed) < 0.02) return rest();
    const stretch = Math.min(0.3, Math.abs(x.speed) * 0.05);
    svg.style.setProperty("--_x", x.at.toFixed(4));
    svg.style.setProperty("--_open", Math.max(0, Math.min(1.08, open.at)).toFixed(4));
    svg.style.setProperty("--_stretch", stretch.toFixed(4));
    // A dragged thumb has its speed from the finger; without a new move it runs out.
    if (grab?.dragging) x.speed *= Math.exp(-seconds * 14);
    frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (prefersReducedMotion(button)) return rest();
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const down = (event: PointerEvent) => {
    if (event.button !== 0 || button.disabled || grab) return;
    held = true;
    deaf = 0;
    side = goal();
    grab = { id: event.pointerId, from: event.clientX, start: side, dragging: false };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    wake();
  };
  const move = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    const way = getComputedStyle(button).direction === "rtl" ? -1 : 1;
    const moved = (event.clientX - grab.from) * way;
    if (!grab.dragging && Math.abs(moved) < SLOP) return;
    if (!grab.dragging) button.setPointerCapture?.(event.pointerId);
    grab.dragging = true;
    const to = grab.start + moved / ((svg.getBoundingClientRect().width / WIDTH) * TRAVEL);
    const inside = Math.max(0, Math.min(1, to));
    const next = inside + Math.max(-0.08, Math.min(0.08, (to - inside) * 0.2));
    const seconds = Math.max(0.004, (event.timeStamp - (last || event.timeStamp)) / 1000);
    x.speed = x.speed * 0.6 + ((next - x.at) / Math.max(seconds, 0.012)) * 0.4;
    x.at = next;
    if (next > 0.5 + PAST) turnTo(1);
    else if (next < 0.5 - PAST) turnTo(0);
    wake();
  };
  const up = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    const { dragging } = grab;
    grab = null;
    held = false;
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    if (dragging) {
      // A flick carries on to the side it was sent to. The drag has chosen then, and the click
      // that may follow it must not turn the switch back.
      const lands = x.at + x.speed * 0.06;
      if (event.type === "pointerup" && Math.abs(lands - 0.5) > PAST) turnTo(lands > 0.5 ? 1 : 0);
      deaf = event.timeStamp + 400;
    }
    wake();
  };
  const click = (event: MouseEvent) => {
    if (!event.isTrusted || !event.detail || event.timeStamp > deaf) return;
    deaf = 0;
    event.stopPropagation();
    event.preventDefault();
  };
  const turned = new MutationObserver(wake);
  turned.observe(button, { attributes: true, attributeFilter: ["data-state"] });
  button.addEventListener("pointerdown", down);
  button.addEventListener("click", click, true);
  return () => {
    rest();
    turned.disconnect();
    button.removeEventListener("pointerdown", down);
    button.removeEventListener("click", click, true);
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
  };
}
