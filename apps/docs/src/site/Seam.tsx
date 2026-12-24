import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type RefObject } from "react";

/** Run over rise of the blade in the Virtari mark. */
const SLOPE = 45.36 / 103.76;

type SeamProps = {
  /** Element the cut runs through; positions are percentages of its width. */
  stage: RefObject<HTMLElement | null>;
  label: string;
  /** Spoken position, for example which side is wider. */
  valueText?: string;
  value: number;
  min: number;
  max: number;
  /** Runs on every pointer move. Write styles here, not state. */
  onMove: (value: number) => void;
  /** Runs once, when the pointer lifts or a key moves the seam. */
  onCommit: (value: number) => void;
};

/** A slanted, draggable cut. Keyboard users move the same cut with the arrow keys. */
export function Seam({ stage, label, valueText, value, min, max, onMove, onCommit }: SeamProps) {
  const drag = useRef<{ offset: number; last: number } | null>(null);
  const clamp = (next: number) => Math.min(max, Math.max(min, next));

  /* Where the cut crosses mid-height when it passes through the pointer. */
  function locate(event: PointerEvent) {
    const box = stage.current!.getBoundingClientRect();
    const fromMiddle = event.clientY - box.top - box.height / 2;
    return (event.clientX - box.left + fromMiddle * SLOPE) / box.width * 100;
  }

  function finish() {
    if (!drag.current) return;
    const { last } = drag.current;
    drag.current = null;
    stage.current?.removeAttribute("data-dragging");
    onCommit(last);
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = event.shiftKey ? 12 : 4;
    const next = { ArrowLeft: value - step, ArrowRight: value + step, Home: min, End: max }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    onCommit(clamp(next));
  }

  return (
    <div className="seam" style={{ "--at": `${value}%` } as CSSProperties} role="separator" aria-orientation="vertical" tabIndex={0}
      aria-label={label} aria-valuenow={Math.round(value)} aria-valuemin={Math.round(min)} aria-valuemax={Math.round(max)} aria-valuetext={valueText}
      onKeyDown={onKeyDown}
      onPointerDown={event => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        drag.current = { offset: value - locate(event), last: value };
        stage.current?.setAttribute("data-dragging", "");
      }}
      onPointerMove={event => {
        if (!drag.current) return;
        const next = clamp(locate(event) + drag.current.offset);
        drag.current.last = next;
        onMove(next);
      }}
      onPointerUp={finish} onLostPointerCapture={finish}>
      <span className="seam-bar"><span className="seam-grip" /></span>
    </div>
  );
}
