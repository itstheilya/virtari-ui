import {
  useCallback, useEffect, useId, useImperativeHandle, useLayoutEffect, useRef, useState, useSyncExternalStore,
  type CSSProperties, type ChangeEvent, type ComponentPropsWithoutRef, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref,
} from "react";
import { cn } from "../../lib/utils/cn";
import { prefersReducedMotion } from "../../lib/utils/spring";
import { useFormReset } from "../../lib/utils/useFormReset";
import { hueColor } from "./color";
import { Turn, between, whole, wrap } from "./turn";

export type ColorRingSize = "sm" | "md" | "lg" | "full";

export interface ColorRingProps extends Omit<ComponentPropsWithoutRef<"div">, "children" | "defaultValue" | "onChange"> {
  /** The hue in whole degrees, 0 to 359. */
  value?: number;
  defaultValue?: number;
  /** Runs for every whole degree while it is turned. */
  onValueChange?: (hue: number) => void;
  /** Runs once a hue is chosen: on release, on a key, at a mark. Save here. */
  onValueCommit?: (hue: number) => void;
  /** Runs on every frame while the bead moves, with the exact hue it shows. For painting, not for state. */
  onTurn?: (hue: number) => void;
  /** Runs when the bead has come to rest. */
  onTurnEnd?: (hue: number) => void;
  /** 192, 256 or 340 px wide, or as wide as its parent. It never grows wider than its parent. */
  size?: ColorRingSize;
  /** Names the ring, and is written under the degree. Without it pass `aria-label` or `aria-labelledby`. */
  label?: ReactNode;
  /** Hues worth stopping at. Each is a dot on the ring, and a bead let go near one rests on it. */
  marks?: readonly number[];
  /** Writes the degree, in the middle and for screen readers. */
  formatValue?: (hue: number) => string;
  /** Takes the place of the degree and the label. A function gets the hue as it turns. */
  children?: ReactNode | ((hue: number) => ReactNode);
  disabled?: boolean;
  /** Sends the hue with a form. */
  name?: string;
  form?: string;
  /** The hidden range input, which holds the focus. */
  inputRef?: Ref<HTMLInputElement>;
  ref?: Ref<HTMLDivElement>;
}

/** Closer to the middle than this part of the width, a small move is a large angle: the bead waits. */
const BLIND = 0.1;
/** A pointer this close to the bead, in degrees, takes it from where it is. For a finger that is at least 24px. */
const GRAB = 14;
const FINGER = 24;
/** How far out the bead sits, as a part of the width. */
const BEAD_AT = 0.398;
const PULL = 7;
/** The blur that joins the drops, as a part of the width. */
const GOO = 7 / 340;

const degrees = (hue: number) => `${hue}°`;
const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** Picks a hue by turning a liquid bead around a ring of color. */
export function ColorRing({
  value, defaultValue = 0, onValueChange, onValueCommit, onTurn, onTurnEnd, size = "md", label, marks, formatValue = degrees, children,
  disabled = false, name, form, inputRef, className, style, ref,
  "aria-label": ariaLabel, "aria-labelledby": ariaLabelledBy, "aria-describedby": ariaDescribedBy, ...props
}: ColorRingProps) {
  const uid = useId();
  const goo = `vds-color-ring-${uid.replace(/[^\w-]/g, "")}`;
  const [turn] = useState(() => new Turn(value ?? defaultValue));
  /** Drawn by React once, so a server page shows the right hue. After that the turn writes it. */
  const [first] = useState(() => wrap(value ?? defaultValue));
  const root = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const lead = useRef<HTMLElement>(null);
  const late = useRef<HTMLElement>(null);
  const dot = useRef<HTMLElement>(null);
  const blur = useRef<SVGFEGaussianBlurElement>(null);
  const grip = useRef<{ id: number; offset: number } | null>(null);
  useImperativeHandle(ref, () => root.current!);
  useImperativeHandle(inputRef, () => input.current!);

  const goal = useSyncExternalStore(turn.subscribe, () => turn.goal, () => turn.goal);
  const latest = useRef({ value, onValueChange, onValueCommit, onTurn, onTurnEnd, marks });
  useIsoLayoutEffect(() => {
    latest.current = { value, onValueChange, onValueCommit, onTurn, onTurnEnd, marks };
  });

  useIsoLayoutEffect(() => {
    const el = root.current!;
    turn.place = (at) => {
      lead.current!.style.rotate = dot.current!.style.rotate = `${at.lead.toFixed(2)}deg`;
      late.current!.style.rotate = `${at.late.toFixed(2)}deg`;
      const hue = wrap(at.lead);
      el.style.setProperty("--_hue", hue.toFixed(1));
      el.style.setProperty("--_color", hueColor(hue));
    };
    turn.still = () => prefersReducedMotion(el);
    turn.onTurn = (hue) => latest.current.onTurn?.(hue);
    turn.onRest = (hue) => latest.current.onTurnEnd?.(hue);
    turn.draw();
    const fit = () => blur.current?.setAttribute("stdDeviation", (el.offsetWidth * GOO).toFixed(2));
    fit();
    const watch = typeof ResizeObserver === "undefined" ? null : new ResizeObserver(fit);
    watch?.observe(el);
    return () => {
      watch?.disconnect();
      turn.destroy();
    };
  }, [turn]);

  /** Back to what the consumer holds, which may not be what was asked for. */
  const settle = useCallback(() => {
    const held = latest.current.value;
    if (held !== undefined && !turn.held && whole(held) !== turn.goal) turn.to(held);
  }, [turn]);
  useEffect(settle, [value, settle]);
  useFormReset(input, () => {
    if (latest.current.value === undefined) turn.to(defaultValue);
  }, form);

  /** Reports a hue that a person chose. */
  const tell = (before: number) => {
    if (turn.goal !== before) latest.current.onValueChange?.(turn.goal);
  };
  const commit = () => {
    latest.current.onValueCommit?.(turn.goal);
    requestAnimationFrame(settle);
  };
  const choose = (hue: number) => {
    const before = turn.goal;
    if (whole(hue) === before) return;
    turn.to(whole(hue));
    tell(before);
    commit();
  };

  const locked = () => input.current!.matches(":disabled");
  /** The angle of the pointer, clockwise from the top, or null too near the middle. */
  const angle = (event: PointerEvent) => {
    const box = root.current!.getBoundingClientRect();
    const x = event.clientX - box.left - box.width / 2;
    const y = event.clientY - box.top - box.height / 2;
    return Math.hypot(x, y) < box.width * BLIND ? null : (Math.atan2(x, -y) * 180) / Math.PI;
  };
  const down = (event: PointerEvent<HTMLDivElement>) => {
    if (grip.current || event.button !== 0 || locked()) return;
    const at = angle(event);
    if (at === null) return;
    // Text selection and the focus the press would take from the input.
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
    input.current!.focus({ preventScroll: true });
    root.current!.setAttribute("data-held", "");
    root.current!.setAttribute("data-pointer", "");
    const off = between(at, turn.at);
    const reach = event.pointerType === "touch" ? Math.max(GRAB, (FINGER / (root.current!.offsetWidth * BEAD_AT)) * (180 / Math.PI)) : GRAB;
    // Taken by the bead it keeps its place under the finger; anywhere else the bead comes to the finger.
    grip.current = { id: event.pointerId, offset: Math.abs(off) <= reach ? off : 0 };
    const before = turn.goal;
    turn.hold();
    if (!grip.current.offset) turn.come(at);
    tell(before);
  };
  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (grip.current?.id !== event.pointerId) return;
    const at = angle(event);
    if (at === null) return;
    const before = turn.goal;
    turn.follow(at + grip.current.offset);
    tell(before);
  };
  const up = (event: PointerEvent<HTMLDivElement>) => {
    if (grip.current?.id !== event.pointerId) return;
    grip.current = null;
    root.current!.removeAttribute("data-held");
    const before = turn.goal;
    turn.drop((end) => {
      const near = latest.current.marks?.find((mark) => Math.abs(between(end, mark)) <= PULL);
      return whole(near ?? end);
    });
    tell(before);
    commit();
  };

  const key = (event: KeyboardEvent<HTMLInputElement>) => {
    root.current!.removeAttribute("data-pointer");
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const by = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 30, PageDown: -30 }[event.key];
    const next = event.key === "Home" ? 0 : event.key === "End" ? 359 : by && turn.goal + by * (event.shiftKey ? 10 : 1);
    if (next === undefined) return;
    // The range input would stop at its ends and mirror in right-to-left; a ring does neither.
    event.preventDefault();
    choose(next);
  };

  return (
    <div
      {...props}
      ref={root}
      className={cn("vds-color-ring", className)}
      style={{ "--_hue": first, "--_color": hueColor(first), ...style } as CSSProperties}
      data-size={size}
      data-disabled={disabled || undefined}
    >
      <svg className="vds-color-ring-defs" aria-hidden="true" focusable="false">
        <filter id={goo} colorInterpolationFilters="sRGB">
          <feGaussianBlur ref={blur} in="SourceGraphic" stdDeviation="5" result="soft" />
          <feColorMatrix in="soft" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 0 24 -10" result="goo" />
          <feComposite in="SourceGraphic" in2="goo" operator="atop" />
        </filter>
      </svg>
      <input
        ref={input}
        className="vds-color-ring-input"
        type="range"
        min={0}
        max={359}
        step={1}
        value={goal}
        onChange={(event: ChangeEvent<HTMLInputElement>) => choose(event.target.valueAsNumber)}
        onKeyDown={key}
        onBlur={() => root.current!.removeAttribute("data-pointer")}
        disabled={disabled}
        name={name}
        form={form}
        aria-label={ariaLabel}
        aria-labelledby={ariaLabelledBy ?? (label != null && !ariaLabel ? `${uid}label` : undefined)}
        aria-describedby={ariaDescribedBy}
        aria-valuetext={formatValue(goal)}
      />
      <div
        className="vds-color-ring-track"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        onLostPointerCapture={up}
      >
        <span className="vds-color-ring-goo" style={{ filter: `url("#${goo}")` }} aria-hidden="true">
          <i className="vds-color-ring-band" />
          <i ref={lead} className="vds-color-ring-bead" style={{ rotate: `${first}deg` }} />
          <i ref={late} className="vds-color-ring-bead" data-late="" style={{ rotate: `${first}deg` }} />
        </span>
        {marks?.map((mark) => (
          <i key={mark} className="vds-color-ring-mark" style={{ rotate: `${mark}deg` }} aria-hidden="true" />
        ))}
        <i ref={dot} className="vds-color-ring-dot" style={{ rotate: `${first}deg` }} aria-hidden="true" />
      </div>
      <div className="vds-color-ring-core">
        <Core turn={turn} format={formatValue} label={label} labelId={`${uid}label`}>{children}</Core>
      </div>
    </div>
  );
}

interface CoreProps {
  turn: Turn;
  format: (hue: number) => string;
  label: ReactNode;
  labelId: string;
  children: ColorRingProps["children"];
}

/** Apart from the ring, because it is all that renders while the bead turns by itself. */
function Core({ turn, format, label, labelId, children }: CoreProps) {
  const shown = useSyncExternalStore(turn.subscribe, () => turn.shown, () => turn.shown);
  if (children != null) {
    return (
      <>
        {typeof children === "function" ? children(shown) : children}
        {label != null ? <span id={labelId} hidden>{label}</span> : null}
      </>
    );
  }
  return (
    <>
      <span className="vds-color-ring-value" aria-hidden="true">{format(shown)}</span>
      {label != null ? <span id={labelId} className="vds-color-ring-label">{label}</span> : null}
    </>
  );
}
