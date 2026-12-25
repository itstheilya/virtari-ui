import { lazy, useMemo, useState } from "react";
import { BrandContext, brandFor, tokenHue } from "./brand";
import { BrandHue } from "./BrandHue";
import { GooFilter } from "./Goo";
import { Hero } from "./Hero";
import { Later } from "./Later";
import { Own } from "./Own";
import { Stage } from "./Stage";
import { useSite } from "./useSite";
import type { SurfaceStyle } from "../App";

const TryWall = lazy(() => import("./TryWall").then(module => ({ default: module.TryWall })));
const ChartDay = lazy(() => import("./ChartDay").then(module => ({ default: module.ChartDay })));

type LandingProps = { dark: boolean; radius?: string; surfaceStyle: SurfaceStyle; onSurfaceStyleChange: (style: SurfaceStyle) => void };

export function Landing({ dark, surfaceStyle, onSurfaceStyleChange }: LandingProps) {
  const { say } = useSite();
  /* Until the visitor turns the dial, the page wears the installed tokens and the dial only reports their hue. */
  const [chosen, setChosen] = useState<number | null>(null);
  const [installed] = useState(tokenHue);
  const theme = dark ? "dark" : "light";
  const brand = useMemo(() => brandFor(chosen), [chosen]);
  return (
    <BrandContext value={brand}><main id="main" tabIndex={-1} className="landing" data-theme={theme} data-brand={chosen ?? undefined} data-surface-style={surfaceStyle} style={brand[theme]}>
      <GooFilter />
      <Hero dark={dark} surfaceStyle={surfaceStyle} onSurfaceStyleChange={onSurfaceStyleChange} />
      <section className="site-wrap sec stage-space" aria-label={say("One interface in five surface modes", "یک رابط در پنج سبک سطح")}>
        <Stage dark={dark} worn={surfaceStyle} onWear={onSurfaceStyleChange} />
      </section>
      <Later className="try-space"><TryWall /></Later>
      <Later className="charts-space"><ChartDay /></Later>
      <BrandHue hue={chosen ?? installed} setHue={setChosen} />
      <Own />
    </main></BrandContext>
  );
}
