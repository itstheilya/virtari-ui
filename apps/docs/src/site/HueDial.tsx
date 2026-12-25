import { useRef, useState, type CSSProperties, type PointerEvent } from "react";
import { Slider } from "@virtari-packages/react-slider";

type HueDialProps = { hue: number; setHue: (hue: number) => void; label: string; value: string };

/** A ring of hues with a liquid bead. The slider is the ring: it keeps keys and screen readers, and here it reads the pointer by angle. */
export function HueDial({ hue, setHue, label, value }: HueDialProps) {
  /* Degrees turned in total, so the bead takes the short way across the top instead of running back round. */
  const turn = useRef(hue);
  const [held, setHeld] = useState(false);
  turn.current += ((hue - turn.current) % 360 + 540) % 360 - 180;
  const aim = (event: PointerEvent<HTMLElement>) => {
    const box = event.currentTarget.getBoundingClientRect();
    const angle = Math.atan2(event.clientX - box.left - box.width / 2, box.top + box.height / 2 - event.clientY) * 180 / Math.PI;
    setHue(Math.round(angle + 360) % 360);
  };
  /* Preventing the default keeps the slider from also reading the pointer along a straight line. */
  return (
    <div className="dial" data-held={held || undefined} style={{ "--dial-turn": turn.current, "--dial-hue": hue } as CSSProperties}>
      <span className="dial-goo" aria-hidden="true"><i className="dial-band" /><i className="dial-bead" /><i className="dial-bead" data-late="" /></span>
      <i className="dial-dot" aria-hidden="true" />
      <Slider className="dial-ring" aria-label={label} min={0} max={359} value={[hue]} onValueChange={([next]) => setHue(next)}
        onPointerDown={event => { event.preventDefault(); event.currentTarget.setPointerCapture(event.pointerId); setHeld(true); aim(event); }}
        onPointerMove={event => { event.preventDefault(); if (held) aim(event); }}
        onPointerUp={event => { event.preventDefault(); setHeld(false); }} onPointerCancel={() => setHeld(false)} />
      <div className="dial-core"><output>{value}</output><span>{label}</span></div>
    </div>
  );
}
