import { lazy, useMemo, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { BrandContext, brandFor, tokenHue } from "./brand";
import { Backdrop } from "./Backdrop";
import { BrandHue } from "./BrandHue";
import { COMPONENT_COUNT } from "./catalog";
import { GooFilter } from "./Goo";
import { Later } from "./Later";
import { Own } from "./Own";
import { Stage } from "./Stage";
import { useSite } from "./useSite";
import type { SurfaceStyle } from "../App";

const TryWall = lazy(() => import("./TryWall").then(module => ({ default: module.TryWall })));
const ChartDay = lazy(() => import("./ChartDay").then(module => ({ default: module.ChartDay })));

type LandingProps = { dark: boolean; radius?: string; surfaceStyle: SurfaceStyle; onSurfaceStyleChange: (style: SurfaceStyle) => void };

export function Landing({ dark, surfaceStyle, onSurfaceStyleChange }: LandingProps) {
  const { say, href, number } = useSite();
  /* Until the visitor turns the dial, the page wears the installed tokens and the dial only reports their hue. */
  const [chosen, setChosen] = useState<number | null>(null);
  const [installed] = useState(tokenHue);
  const theme = dark ? "dark" : "light";
  const brand = useMemo(() => brandFor(chosen), [chosen]);
  return (
    <BrandContext value={brand}><main id="main" tabIndex={-1} className="landing" data-theme={theme} data-brand={chosen ?? undefined} data-surface-style={surfaceStyle} style={brand[theme]}>
      <GooFilter />
      <Backdrop name="hero" moving />
      <section className="hero" aria-labelledby="hero-title">
        <div className="site-wrap hero-copy">
          <h1 id="hero-title">{say("A design system you can touch.", "دیزاین سیستمی که می‌شود لمسش کرد.")}</h1>
          <p>{say(`${COMPONENT_COUNT} components for React and React Native, in five surface modes, installed as source you own.`, `${number(COMPONENT_COUNT)} کامپوننت برای ری‌اکت و ری‌اکت نیتیو، در پنج سبک سطح، به‌صورت سورسی که مال خودتان است.`)}</p>
          <div className="site-actions">
            <Button asChild size="lg"><a href={href("components")}>{say("Browse components", "دیدن کامپوننت‌ها")}</a></Button>
            <Button asChild size="lg" variant="ghost" color="contrast"><a href={href("installation")}>{say("Get started", "شروع کنید")}</a></Button>
          </div>
        </div>
        <div className="site-wrap"><Stage dark={dark} worn={surfaceStyle} onWear={onSurfaceStyleChange} /></div>
      </section>
      <Later className="try-space"><TryWall /></Later>
      <Later className="charts-space"><ChartDay /></Later>
      <BrandHue hue={chosen ?? installed} setHue={setChosen} />
      <Own />
    </main></BrandContext>
  );
}
