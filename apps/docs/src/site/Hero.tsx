import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { IconArrowsHorizontal } from "@virtari-packages/react-icons";
import { RadioField, RadioGroup } from "@virtari-packages/react-radio-group";
import type { SurfaceStyle } from "../App";
import { COMPONENT_COUNT } from "./catalog";
import { Drop } from "./drop";
import { SURFACES } from "./surfaces";
import { useSite } from "./useSite";

type HeroProps = { dark: boolean; surfaceStyle: SurfaceStyle; onSurfaceStyleChange: (style: SurfaceStyle) => void };

/* On a phone the English headline takes three lines, so the longest word still fills the measure. */
const NARROW = "(max-width: 639.98px)";

/** The landing headline with one drop of glass lying on it. The drop wears the surface mode picked beside it. */
export function Hero({ dark, surfaceStyle, onSurfaceStyleChange }: HeroProps) {
  const { say, pick, href, number, fa } = useSite();
  /* The drop arrives as liquid glass, the material the picture is about; after that it follows the site. */
  const [mode, setMode] = useState<SurfaceStyle>("liquid-glass");
  const [worn, setWorn] = useState(surfaceStyle);
  if (worn !== surfaceStyle) { setWorn(surfaceStyle); setMode(surfaceStyle); }
  const [narrow, setNarrow] = useState(() => matchMedia(NARROW).matches);
  const [used, setUsed] = useState(false);
  const root = useRef<HTMLElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const title = useRef<HTMLHeadingElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const grip = useRef<HTMLButtonElement>(null);
  const probe = useRef<HTMLSpanElement>(null);
  const room = useRef<HTMLDivElement>(null);
  const hint = useRef<HTMLParagraphElement>(null);
  const drop = useRef<Drop | null>(null);

  const lines = fa ? ["ماده را", "لمس کنید."] : narrow ? ["Touch", "the", "material."] : ["Touch the", "material."];
  const text = lines.join("\n");

  useEffect(() => {
    const query = matchMedia(NARROW);
    const change = () => setNarrow(query.matches);
    query.addEventListener("change", change);
    return () => query.removeEventListener("change", change);
  }, []);

  useLayoutEffect(() => {
    const made = new Drop({ root: root.current!, layer: layer.current!, title: title.current!, canvas: canvas.current!, grip: grip.current!, probe: probe.current!, room: room.current!, hint: hint.current!, onUse: () => setUsed(true) }, "liquid-glass");
    drop.current = made;
    return () => { made.destroy(); drop.current = null; };
  }, []);
  useLayoutEffect(() => { drop.current?.relayout(); }, [text]);
  useLayoutEffect(() => { drop.current?.refresh(); }, [dark]);
  useLayoutEffect(() => { drop.current?.setMode(mode); }, [mode]);

  const choose = (next: string) => {
    const style = next as SurfaceStyle;
    setMode(style);
    onSurfaceStyleChange(style);
  };

  return (
    <section className="hero" aria-labelledby="hero-title" ref={root}>
      <div className="site-wrap hero-wrap">
        <div className="hero-stage">
          <h1 id="hero-title" className="hero-title" ref={title}>
            {lines.map((line, index) => <span key={line} className="hero-line" data-line="">{line}{index < lines.length - 1 ? " " : ""}<span className="hero-base" data-base="" /></span>)}
          </h1>
          <div ref={room} />
          <p className="hero-hint" ref={hint} data-used={used ? "" : undefined} aria-hidden="true"><IconArrowsHorizontal size={16} aria-hidden />{say("Drag the drop", "قطره را بکشید")}</p>
          <div className="hero-drop" dir="ltr" ref={layer}>
            <canvas className="hero-glass" ref={canvas} aria-hidden="true" />
            <Button ref={grip} className="hero-grip" variant="link" aria-label={say("Glass drop. Drag it, or move it with the arrow keys.", "قطرهٔ شیشه‌ای. آن را بکشید یا با کلیدهای جهت جابه‌جا کنید.")} />
            <span className="hero-probe" ref={probe} aria-hidden="true" />
          </div>
        </div>
        <div className="hero-foot">
          <div className="hero-lead">
            <p className="hero-sub">{say(`${COMPONENT_COUNT} components for React and React Native, in five surface modes, installed as source you own.`, `${number(COMPONENT_COUNT)} کامپوننت برای ری‌اکت و ری‌اکت نیتیو، در پنج سبک سطح، به‌صورت سورسی که مال خودتان است.`)}</p>
            <div className="hero-actions">
              <Button asChild size="xl"><a href={href("components")}>{say("Browse components", "دیدن کامپوننت‌ها")}</a></Button>
              <Button asChild size="xl" variant="outline" color="contrast"><a href={href("installation")}>{say("Get started", "شروع کنید")}</a></Button>
            </div>
          </div>
          <RadioGroup className="hero-modes" aria-label={say("Material of the drop and surface mode of the site", "جنس قطره و سبک سطح سایت")} value={mode} onValueChange={choose} size="sm">
            <div className="hero-mode-set">
              {SURFACES.map(surface => <RadioField key={surface.id} value={surface.id} label={pick(surface.name)} labelProps={{ className: "hero-mode" }} />)}
            </div>
          </RadioGroup>
        </div>
      </div>
    </section>
  );
}
