import { lazy, useLayoutEffect, useState } from "react";
import { BrandHue } from "./BrandHue";
import { GooFilter } from "./Goo";
import { Hero } from "./Hero";
import { brandHue } from "./hue";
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
  /* Until the visitor turns the ring, the page wears the installed tokens and the ring only reports their hue. */
  useState(() => brandHue.reset());
  useLayoutEffect(() => () => brandHue.reset(), []);
  const theme = dark ? "dark" : "light";
  /* Each part starts the palette again, so a turn of the ring recolors the parts in view and leaves the rest for when it settles. */
  const part = { "data-theme": theme, "data-surface-style": surfaceStyle };
  return (
    <main id="main" tabIndex={-1} className="landing" data-theme={theme} data-surface-style={surfaceStyle}>
      <GooFilter />
      <div className="room" aria-hidden="true" {...part} />
      <div className="part" {...part}><Hero dark={dark} surfaceStyle={surfaceStyle} onSurfaceStyleChange={onSurfaceStyleChange} /></div>
      <div className="part" {...part}><section className="site-wrap sec stage-space" aria-label={say("One interface in five surface modes", "یک رابط در پنج سبک سطح")}>
        <Stage dark={dark} worn={surfaceStyle} onWear={onSurfaceStyleChange} />
      </section></div>
      <div className="part" {...part}><Later className="try-space"><TryWall /></Later></div>
      <div className="part" {...part}><Later className="charts-space"><ChartDay /></Later></div>
      <div className="part" {...part}><BrandHue /></div>
      <div className="part" {...part}><Own /></div>
    </main>
  );
}
