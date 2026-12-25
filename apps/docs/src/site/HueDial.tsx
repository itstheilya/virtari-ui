import { useLayoutEffect, useRef, useState, type PointerEvent } from "react";
import { Slider } from "@virtari-packages/react-slider";
import { hueTurn, useChosenHue, useShownHue } from "./hue";

type HueDialProps = { label: string; format: (hue: number) => string };

/** The degree in the middle. Apart from the dial, because it is the only thing that renders while the ring turns. */
function Degree({ format }: Pick<HueDialProps, "format">) {
  return <output>{format(useShownHue())}</output>;
}

/** A ring of hues with a liquid bead. The slider is the ring: it keeps keys and screen readers, and here it reads the pointer by angle. */
export function HueDial({ label, format }: HueDialProps) {
  const chosen = useChosenHue();
  const [held, setHeld] = useState(false);
  const lead = useRef<HTMLElement>(null), late = useRef<HTMLElement>(null), dot = useRef<HTMLElement>(null);
  useLayoutEffect(() => hueTurn.attach({ lead: lead.current!, late: late.current!, dot: dot.current! }), []);
  const angle = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    return Math.atan2(event.clientX - box.left - box.width / 2, box.top + box.height / 2 - event.clientY) * 180 / Math.PI;
  };
  const drop = () => { setHeld(false); hueTurn.drop(); };
  /* Preventing the default keeps the slider from also reading the pointer along a straight line. */
  return (
    <div className="dial" data-held={held || undefined}>
      <span className="dial-goo" aria-hidden="true"><i className="dial-band" /><i ref={lead} className="dial-bead" /><i ref={late} className="dial-bead" data-late="" /></span>
      <i ref={dot} className="dial-dot" aria-hidden="true" />
      <Slider className="dial-ring" aria-label={label} min={0} max={359} value={[chosen]} onValueChange={([next]) => hueTurn.to(next)}
        onPointerDown={event => { event.preventDefault(); if (event.pointerType === "mouse" && event.button !== 0) return; event.currentTarget.setPointerCapture(event.pointerId); setHeld(true); hueTurn.hold(angle(event)); }}
        onPointerMove={event => { event.preventDefault(); hueTurn.follow(angle(event)); }}
        onPointerUp={event => { event.preventDefault(); drop(); }} onPointerCancel={drop} />
      <div className="dial-core"><Degree format={format} /><span>{label}</span></div>
    </div>
  );
}
