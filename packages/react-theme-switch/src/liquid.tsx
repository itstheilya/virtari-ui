import { useEffect, useRef, type ReactNode } from "react";
import { prefersReducedMotion } from "@virtari-packages/utils";

/**
 * A plain track that says which theme is on, with a plain thumb that holds the
 * sun or the moon. Touched, clicked or dragged, the thumb opens into clear
 * glass, taller than the track, stretches on its way across and closes again.
 * A dragged thumb takes the track, the icon and the words with it. The switch
 * itself is turned when the thumb is let go, to the side it is nearer to.
 *
 * The glass is a drawing, so it looks the same in every browser: the track is
 * cut out under the thumb and drawn again inside it, a little smaller about the
 * thumb's middle, which is what a lens shows. Three numbers place all of it, in
 * the stylesheet: `--_x` (0 light, 1 dark), `--_open` and `--_stretch`.
 * The drawing is as large as the track; the open glass reaches out of it.
 */
const WIDTH = 64, HEIGHT = 25;
const TRACK = { width: WIDTH, height: HEIGHT, rx: HEIGHT / 2 };
/** How far the thumb travels, in units of the drawing. */
const TRAVEL = 33;
/** A pointer that moves less than this is a tap. A finger is less steady than a mouse. */
const SLOP = { mouse: 4, finger: 8 };
/** How long a turned switch may take to follow, in ms: a change waits for a page effect that is still on. */
const PATIENCE = 2500;

export function Liquid({ id, light, dark, children }: { id: string; light: ReactNode; dark: ReactNode; children: ReactNode }) {
  const svg = useRef<SVGSVGElement>(null);
  useEffect(() => (svg.current ? bringToLife(svg.current) : undefined), []);
  const picture = (
    <>
      <rect {...TRACK} fill={`url(#${id}d)`} />
      <rect className="vds-ts-late" {...TRACK} fill={`url(#${id}n)`} />
      <g className="vds-ts-words" fill="var(--_word)" textAnchor="middle" dominantBaseline="central">
        <text className="vds-ts-day-word" x="45.5" y="13">{light}</text>
        <text className="vds-ts-night-word" x="18.5" y="13">{dark}</text>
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
        <mask id={`${id}h`} maskUnits="userSpaceOnUse" x="-12" y="-12" width={WIDTH + 24} height={HEIGHT + 24}>
          <rect x="-12" y="-12" width={WIDTH + 24} height={HEIGHT + 24} fill="#fff" />
          <rect className="vds-ts-lens" fill="#000" />
        </mask>
      </defs>
      <g mask={`url(#${id}h)`}>
        <g className="vds-ts-at"><ellipse className="vds-ts-glass" cx="0" cy="27.5" rx="25" ry="10" fill={`url(#${id}s)`} /></g>
        {picture}
      </g>
      <g className="vds-ts-glass" clipPath={`url(#${id}b)`}>
        <rect className="vds-ts-lens" fill={`url(#${id}g)`} />
        <g className="vds-ts-seen">{picture}</g>
      </g>
      <rect className="vds-ts-lens vds-ts-thumb" fill="var(--_thumb)" />
      <rect className="vds-ts-lens vds-ts-glass" fill="none" stroke={`url(#${id}l)`} strokeWidth="2.4" clipPath={`url(#${id}b)`} />
      <rect className="vds-ts-lens vds-ts-glass" fill="none" stroke={`url(#${id}r)`} strokeWidth=".7" />
      <g className="vds-ts-at"><g transform="translate(-8 4.5) scale(.667)" className="vds-ts-icon" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">{children}</g></g>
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
  let grab: { id: number; from: number; start: number; at: number; dragging: boolean } | null = null;
  let deaf = 0;
  /** The side the thumb goes to. A switch turned by a drag is there at once; its state follows a moment later. */
  let side = goal(), late = 0;
  const turnTo = (to: number) => {
    if (to === side) return;
    side = to;
    clearTimeout(late);
    // A switch that was not allowed to turn takes its thumb back.
    late = window.setTimeout(settle, PATIENCE);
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
    const to = side;
    for (let i = 0; i < 4; i++) {
      if (!grab?.dragging) spring(x, to, 300, 27, seconds / 4);
      const away = !grab?.dragging && Math.abs(to - x.at) > 0.06;
      spring(open, held || away ? 1 : 0, held || away ? 620 : 260, held || away ? 40 : 28, seconds / 4);
    }
    if (!held && side === goal() && Math.abs(open.at) < 0.004 && Math.abs(open.speed) < 0.05 && Math.abs(to - x.at) < 0.002 && Math.abs(x.speed) < 0.02) return rest();
    const stretch = Math.min(0.3, Math.abs(x.speed) * 0.05);
    svg.style.setProperty("--_x", x.at.toFixed(4));
    svg.style.setProperty("--_open", Math.max(0, Math.min(1.08, open.at)).toFixed(4));
    svg.style.setProperty("--_stretch", stretch.toFixed(4));
    // A dragged thumb has its speed from the finger; without a new move it runs out.
    if (grab?.dragging) x.speed *= Math.exp(-seconds * 14);
    frame = requestAnimationFrame(step);
  };
  const wake = () => {
    if (prefersReducedMotion(button)) {
      rest();
      // The thumb still goes where it is dragged.
      if (grab?.dragging) svg.style.setProperty("--_x", Math.max(0, Math.min(1, grab.at)).toFixed(4));
      return;
    }
    if (frame) return;
    last = performance.now();
    frame = requestAnimationFrame(step);
  };

  const settle = () => {
    clearTimeout(late);
    side = goal();
    wake();
  };

  const down = (event: PointerEvent) => {
    if (event.button !== 0 || button.disabled || grab) return;
    held = true;
    deaf = 0;
    grab = { id: event.pointerId, from: event.clientX, start: side, at: side, dragging: false };
    addEventListener("pointermove", move);
    addEventListener("pointerup", up);
    addEventListener("pointercancel", up);
    wake();
  };
  const move = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    const way = getComputedStyle(button).direction === "rtl" ? -1 : 1;
    if (!grab.dragging) {
      const slop = event.pointerType === "mouse" ? SLOP.mouse : SLOP.finger;
      const first = event.clientX - grab.from;
      if (Math.abs(first) < slop) return;
      // The drag starts here, so the thumb does not jump.
      grab.from += Math.sign(first) * slop;
      grab.dragging = true;
      button.setPointerCapture?.(event.pointerId);
    }
    const moved = (event.clientX - grab.from) * way;
    const to = grab.start + moved / ((svg.getBoundingClientRect().width / WIDTH) * TRAVEL);
    const inside = Math.max(0, Math.min(1, to));
    const next = inside + Math.max(-0.08, Math.min(0.08, (to - inside) * 0.2));
    const seconds = Math.max(0.004, (event.timeStamp - (last || event.timeStamp)) / 1000);
    x.speed = x.speed * 0.6 + ((next - x.at) / Math.max(seconds, 0.012)) * 0.4;
    x.at = grab.at = next;
    wake();
  };
  const up = (event: PointerEvent) => {
    if (!grab || event.pointerId !== grab.id) return;
    const { dragging, at } = grab;
    grab = null;
    held = false;
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
    if (dragging) {
      // A flick carries on to the side it was sent to. The drag has chosen then, and the click
      // that may follow it must not turn the switch back.
      if (event.type === "pointerup") turnTo(at + x.speed * 0.06 > 0.5 ? 1 : 0);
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
  const turned = new MutationObserver(settle);
  turned.observe(button, { attributes: true, attributeFilter: ["data-state"] });
  button.addEventListener("pointerdown", down);
  button.addEventListener("click", click, true);
  return () => {
    clearTimeout(late);
    rest();
    turned.disconnect();
    button.removeEventListener("pointerdown", down);
    button.removeEventListener("click", click, true);
    removeEventListener("pointermove", move);
    removeEventListener("pointerup", up);
    removeEventListener("pointercancel", up);
  };
}
