import { lazy, useMemo, useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { BrandContext, BRAND_HUE, brandFor } from "./brand";
import { Backdrop } from "./Backdrop";
import { BrandHue } from "./BrandHue";
import { COMPONENT_COUNT } from "./catalog";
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
  const [hue, setHue] = useState(BRAND_HUE);
  const theme = dark ? "dark" : "light";
  const brand = useMemo(() => brandFor(hue), [hue]);
  return (
    <BrandContext value={brand}><main id="main" tabIndex={-1} className="landing" data-theme={theme} data-surface-style={surfaceStyle} style={brand[theme]}>
      <section className="hero" aria-labelledby="hero-title">
        <Backdrop name="hero" />
        <div className="site-wrap hero-copy">
          <h1 id="hero-title">{say("One interface. Five surfaces.", "یک رابط. پنج سطح.")}</h1>
          <p>{say(`Virtari is a design system for React and React Native. ${COMPONENT_COUNT} components you own as source, each built for five surface modes.`, `ویرتاری یک دیزاین سیستم برای ری‌اکت و ری‌اکت نیتیو است. ${number(COMPONENT_COUNT)} کامپوننت که سورسش مال شماست و هر کدام برای پنج سبک سطح ساخته شده.`)}</p>
          <div className="site-actions">
            <Button asChild size="lg"><a href={href("components")}>{say("Browse components", "دیدن کامپوننت‌ها")}</a></Button>
            <Button asChild size="lg" variant="ghost" color="contrast"><a href={href("installation")}>{say("Get started", "شروع کنید")}</a></Button>
          </div>
        </div>
        <div className="site-wrap"><Stage dark={dark} worn={surfaceStyle} onWear={onSurfaceStyleChange} /></div>
      </section>
      <Later className="try-space"><TryWall /></Later>
      <Later className="charts-space"><ChartDay /></Later>
      <BrandHue hue={hue} setHue={setHue} />
      <Own />
    </main></BrandContext>
  );
}
