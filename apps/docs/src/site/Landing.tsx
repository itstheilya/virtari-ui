import { lazy, Suspense, useMemo, type ReactNode, useRef, useState, type CSSProperties } from "react";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CopyButton } from "@virtari-packages/react-copy-button";
import { InputField } from "@virtari-packages/react-input";
import { Label } from "@virtari-packages/react-label";
import { Progress } from "@virtari-packages/react-progress";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { IconArrowRight } from "@virtari-packages/react-icons";
import { BrandContext, BRAND_HUE, brandFor, STEPS, useBrand } from "./brand";
import { COMPONENT_COUNT } from "./catalog";
import { CutStage } from "./CutStage";
import { GlassTest } from "./GlassTest";
import { Mesh } from "./Mesh";
import { Seam } from "./Seam";
import { SURFACES } from "./surfaces";
import { AI_COUNTS } from "./counts";
import { useNear } from "./useNear";
import { useSite } from "./useSite";
import heroDark from "../assets/mesh/hero-dark.avif";
import heroDarkSmall from "../assets/mesh/hero-dark-sm.avif";
import heroLight from "../assets/mesh/hero-light.avif";
import heroLightSmall from "../assets/mesh/hero-light-sm.avif";
import type { SurfaceStyle } from "../App";

const INSTALL = "pnpm dlx virtari@latest init";

const BRANDS: [name: string, fa: string, hue: number][] = [["Virtari blue", "آبی ویرتاری", 265], ["Teal", "سبزآبی", 185], ["Clay", "آجری", 45], ["Rose", "گلی", 5], ["Violet", "بنفش", 300]];
const ROLES: [span: number, en: string, fa: string][] = [[2, "Canvas", "بوم"], [3, "Fills", "سطح کنترل"], [3, "Borders", "خط‌ها"], [2, "Solids", "یکدست"], [2, "Text", "متن"]];

function GrayBand({ hue, setHue }: { hue: number; setHue: (hue: number) => void }) {
  const { say, pick, number } = useSite();
  const { light, dark } = useBrand();
  const sample = (theme: "light" | "dark") => (
    <div className="gray-sample" data-theme={theme} data-surface-style="tonal" style={theme === "light" ? light : dark}>
      <Card>
        <CardHeader><CardTitle>{say("Storage", "فضای ذخیره")}</CardTitle><CardDescription>{say("64 GB of 100 GB used", "۶۴ از ۱۰۰ گیگابایت")}</CardDescription></CardHeader>
        <CardContent><Progress value={64} aria-label={say("Storage used", "فضای استفاده‌شده")} /><Button fullWidth>{say("Add space", "افزودن فضا")}</Button></CardContent>
      </Card>
    </div>
  );
  return (
    <section className="gray-band" aria-labelledby="gray-title">
      <div className="site-wrap gray-head">
        <div><h2 id="gray-title">{say("One gray, set by your brand color", "یک خاکستری، برگرفته از رنگ برند شما")}</h2>
          <p>{say("Every neutral in Virtari comes from one twelve-step scale that shares its hue with your brand. Turn the hue and this whole page follows, grays included. The lightness of each step stays put, so contrast does too.", "همهٔ خنثی‌های ویرتاری از یک مقیاس دوازده‌پله‌ای می‌آیند که فام آن همان فام برند شماست. فام را بچرخانید تا کل این صفحه، با خاکستری‌هایش، همراه شود. روشنایی هر پله ثابت می‌ماند و کنتراست هم همین‌طور.")}</p></div>
        <div className="gray-control">
          <div className="cut-row"><span id="hue-label">{say("Brand hue", "فام برند")}</span><output>{number(hue)}°</output></div>
          <Slider aria-label={say("Brand hue", "فام برند")} min={0} max={359} value={[hue]} onValueChange={([value]) => setHue(value)} />
          <div className="gray-brands">{BRANDS.map(([en, fa, value]) => <Button key={value} size="sm" variant="outline" color="contrast" aria-pressed={hue === value} onClick={() => setHue(value)} leftSection={<i style={{ background: `oklch(.55 .19 ${value})` }} />}>{pick([en, fa])}</Button>)}</div>
        </div>
      </div>
      <div className="gray-ramps" aria-hidden="true" inert>
        {(["light", "dark"] as const).map(theme => <div key={theme} className="gray-ramp" data-theme={theme} style={theme === "light" ? light : dark}>{Array.from({ length: STEPS }, (_, index) => <i key={index} style={{ background: `var(--vds-color-neutral-${index + 1})` }} />)}</div>)}
        <div className="gray-samples">{sample("light")}{sample("dark")}</div>
      </div>
      <ol className="gray-roles">{ROLES.map(([span, en, fa]) => <li key={en} style={{ flexGrow: span }}>{pick([en, fa])}</li>)}</ol>
    </section>
  );
}

function SurfaceRules({ dark, worn, onWear }: { dark: boolean; worn: SurfaceStyle; onWear: (style: SurfaceStyle) => void }) {
  const { say, pick } = useSite();
  const brand = useBrand();
  return (
    <section className="site-wrap rules" aria-labelledby="rules-title">
      <h2 id="rules-title">{say("Each surface has its own color rules", "هر سطح، قاعدهٔ رنگ خودش را دارد")}</h2>
      <p>{say("Put one on. The whole site wears it, and keeps it while you look around.", "یکی را بپوشید. کل سایت آن را می‌پوشد و تا وقتی می‌چرخید نگهش می‌دارد.")}</p>
      <div className="rules-grid">
        {SURFACES.map(surface => (
          <article key={surface.id}>
            <div className="rules-shot" data-theme={dark ? "dark" : "light"} data-surface-style={surface.id} style={brand[dark ? "dark" : "light"]} aria-hidden="true" inert>
              {surface.id.includes("glass") && <Mesh small name={surface.id === "glass" ? "molten" : "film"} />}
              <Card><CardContent><InputField label={say("Name", "نام")} defaultValue={say("Sara", "سارا")} /></CardContent></Card>
              <div className="cut-dock"><Button size="sm">{say("Save", "ذخیره")}</Button><Button size="sm" variant="ghost" color="contrast">{say("Cancel", "انصراف")}</Button></div>
            </div>
            <h3>{pick(surface.name)}</h3>
            <p className="rules-by">{pick(surface.by)}</p>
            <p>{pick(surface.why)}</p>
            <p className="rules-use">{pick(surface.use)}</p>
            <Button size="sm" variant={worn === surface.id ? "solid" : "outline"} color={worn === surface.id ? "primary" : "contrast"} aria-pressed={worn === surface.id} onClick={() => onWear(surface.id)}
              aria-label={say(`Wear ${surface.name[0]}`, `پوشیدن ${surface.name[1]}`)}>{worn === surface.id ? say("Wearing it", "پوشیده‌اید") : say("Wear it", "بپوشید")}</Button>
          </article>
        ))}
      </div>
    </section>
  );
}

function DeliveryCard({ dir, cut }: { dir: "ltr" | "rtl"; cut: number }) {
  const t = (en: string, fa: string) => dir === "rtl" ? fa : en;
  const theme = dir === "ltr" ? "light" : "dark";
  const brand = useBrand();
  return (
    <div dir={dir} lang={dir === "rtl" ? "fa" : "en"} className="mirror-side" data-side={dir} data-theme={theme} style={{ ...brand[theme], "--at": `${cut}%` } as CSSProperties}>
      <Card>
        <CardHeader><div className="cut-row"><CardTitle>{t("Delivery", "ارسال")}</CardTitle><Badge color="success">{t("On time", "به‌موقع")}</Badge></div><CardDescription>{t("Order 4,218 arrives Monday", "سفارش ۴٬۲۱۸ دوشنبه می‌رسد")}</CardDescription></CardHeader>
        <CardContent>
          <Progress value={35} aria-label={t("Delivery", "ارسال")} />
          <div className="cut-row"><Label htmlFor={`door-${dir}`}>{t("Leave at the door", "تحویل پشت در")}</Label><Switch id={`door-${dir}`} defaultChecked /></div>
          <Slider aria-label={t("Tip", "انعام")} defaultValue={[35]} />
          <Button fullWidth rightSection={<IconArrowRight className="docs-directional-icon" size={18} />}>{t("Track the order", "پیگیری سفارش")}</Button>
        </CardContent>
      </Card>
    </div>
  );
}

function Mirror() {
  const { say, fa, number } = useSite();
  const stage = useRef<HTMLDivElement>(null);
  const [cut, setCut] = useState(50);
  /* The seam can leave the card on both sides; the share it reports cannot. */
  const share = Math.max(0, Math.min(100, Math.round(cut)));
  return (
    <section className="mirror" aria-labelledby="mirror-title">
      <div className="site-wrap mirror-in">
        <div><h2 id="mirror-title">{say("Pull the blade. Read it the other way.", "تیغه را بکشید. از سمت دیگر بخوانید.")}</h2><p>{say("One card, cut between English and Persian. Spacing, icons, progress, sliders and arrow keys all follow the reading direction.", "یک کارت، بریده میان انگلیسی و فارسی. فاصله‌ها، آیکون‌ها، نوار پیشرفت، اسلایدر و کلیدهای جهت همه از جهت خواندن پیروی می‌کنند.")}</p></div>
        <div ref={stage} className="mirror-stage" dir="ltr">
          <DeliveryCard dir="ltr" cut={cut} />
          <DeliveryCard dir="rtl" cut={cut} />
          <Seam stage={stage} value={cut} min={-12} max={112} label={say("Cut between English and Persian", "برش میان انگلیسی و فارسی")}
            valueText={fa ? `${number(share)}٪ انگلیسی` : `${share}% English`}
            onMove={value => { for (const element of stage.current!.children) (element as HTMLElement).style.setProperty("--at", `${value}%`); }} onCommit={setCut} />
        </div>
      </div>
    </section>
  );
}

const EDITS = {
  variant: ["soft", "solid", "outline", "ghost"],
  color: ["primary", "success", "danger", "contrast"],
  size: ["lg", "xl", "sm", "md"],
} as const;
type Edits = { [Key in keyof typeof EDITS]: number };

type Platform = "web" | "native";
/** The React Native registry has its own address, which init saves in the project. */
const INSTALL_NATIVE = "npx virtari init --registry https://raw.githubusercontent.com/itstheilya/virtari-ui/main/native/registry.json";

/** The copied file, with three values you can press to change. */
function Ownership() {
  const { say, href, number } = useSite();
  const brand = useBrand();
  const [platform, setPlatform] = useState<Platform>("web");
  const native = platform === "native";
  const [at, setAt] = useState<Edits>({ variant: 0, color: 0, size: 0 });
  const value = <Key extends keyof typeof EDITS>(key: Key) => EDITS[key][at[key]] as (typeof EDITS)[Key][number];
  const token = (key: keyof typeof EDITS) => (
    <span className="own-prop">{"      "}{key}="<button type="button" onClick={() => setAt(now => ({ ...now, [key]: (now[key] + 1) % EDITS[key].length }))}
      aria-label={say(`Change ${key}, now ${value(key)}`, `تغییر ${key}، اکنون ${value(key)}`)}>{value(key)}</button>"{"\n"}</span>
  );
  return (
    <section className="site-wrap own" aria-labelledby="own-title">
      <div className="own-copy">
        <h2 id="own-title">{say("Edit the file. It is yours.", "فایل را ویرایش کنید. مال شماست.")}</h2>
        <p>{say("Virtari copies source into your project: the component, its styles and only the parts it needs. Press the underlined values to try it.", "ویرتاری سورس را در پروژهٔ شما کپی می‌کند: خود کامپوننت، استایل‌ها و فقط بخش‌هایی که لازم دارد. مقدارهای زیرخط‌دار را فشار دهید.")}</p>
        <p>{say("React Native has the same components with the same names and props, rebuilt for touch.", "ری‌اکت نیتیو همین کامپوننت‌ها را با همین نام‌ها و پراپ‌ها دارد که برای لمس از نو ساخته شده‌اند.")}</p>
        <p>{say(`AI coding tools can learn it too: ${number(AI_COUNTS.skills)} skills and a local MCP server cover React, React Native and the design file.`, `ابزارهای هوش مصنوعی هم می‌توانند یادش بگیرند: ${number(AI_COUNTS.skills)} اسکیل و یک سرور MCP محلی، ری‌اکت، ری‌اکت نیتیو و فایل طراحی را پوشش می‌دهند.`)}</p>
        <div className="site-actions"><Button asChild><a href={href("installation")}>{say("Read the install guide", "راهنمای نصب")}</a></Button><Button asChild variant="ghost" color="contrast"><a href={href("ai-integration")}>{say("Set up AI tools", "راه‌اندازی ابزار هوش مصنوعی")}</a></Button></div>
      </div>
      <div className="own-desk" data-theme="dark" style={brand.dark}>
        <div className="own-bar">
          <SegmentedControl size="sm" value={platform} onValueChange={next => setPlatform(next as Platform)} aria-label={say("Platform", "پلتفرم")}>
            <SegmentedControlItem value="web">React</SegmentedControlItem>
            <SegmentedControlItem value="native">React Native</SegmentedControlItem>
          </SegmentedControl>
          <CopyButton text={native ? INSTALL_NATIVE : INSTALL} copyLabel={native ? say("Copy React Native install command", "کپی فرمان نصب ری‌اکت نیتیو") : say("Copy React install command", "کپی فرمان نصب ری‌اکت")} />
        </div>
        <pre dir="ltr"><code>{`import { Button } from "${native ? "./src/virtari" : "./virtari"}/components/button";\n\nexport ${native ? "default " : ""}function App() {\n  return (\n    <Button\n`}{token("variant")}{token("color")}{token("size")}{"    >\n      "}{say("Book a table", "رزرو میز")}{"\n    </Button>\n  );\n}"}</code></pre>
        <div className="own-result" data-theme="light" style={brand.light} aria-live="polite"><Button variant={value("variant")} color={value("color")} size={value("size")}>{say("Book a table", "رزرو میز")}</Button></div>
      </div>
    </section>
  );
}

const TryWall = lazy(() => import("./TryWall").then(module => ({ default: module.TryWall })));

const ChartDay = lazy(() => import("./ChartDay").then(module => ({ default: module.ChartDay })));

/** Holds the space of a heavy section, and loads it as the reader gets close. */
function Later({ className, children }: { className: string; children: ReactNode }) {
  const space = useRef<HTMLDivElement>(null);
  const near = useNear(space, "1200px");
  return <div ref={space} className={className}>{near && <Suspense fallback={null}>{children}</Suspense>}</div>;
}

type LandingProps = { dark: boolean; radius?: string; surfaceStyle: SurfaceStyle; onSurfaceStyleChange: (style: SurfaceStyle) => void };

export function Landing({ dark, radius, surfaceStyle, onSurfaceStyleChange }: LandingProps) {
  const { say, href, number } = useSite();
  const [hue, setHue] = useState(BRAND_HUE);
  const theme = dark ? "dark" : "light";
  const brand = useMemo(() => brandFor(hue), [hue]);
  return (
    <BrandContext value={brand}><main id="main" tabIndex={-1} className="landing" data-theme={theme} data-surface-style={surfaceStyle} style={brand[theme]}>
      <section className="hero" aria-labelledby="hero-title">
        <img className="hero-mesh" src={dark ? heroDarkSmall : heroLightSmall} srcSet={dark ? `${heroDarkSmall} 900w, ${heroDark} 2000w` : `${heroLightSmall} 900w, ${heroLight} 2000w`} sizes="108vw" alt="" fetchPriority="high" width={2000} height={1100} />
        <div className="site-wrap hero-copy">
          <h1 id="hero-title">{say("Change the material. Keep the interface.", "جنس را عوض کنید. رابط همان می‌ماند.")}</h1>
          <div>
            <p>{say(`Virtari is a React design system of ${COMPONENT_COUNT} components you own as source. Drag a cut below to see one interface in five materials.`, `ویرتاری یک دیزاین سیستم ری‌اکت با ${number(COMPONENT_COUNT)} کامپوننت است که سورسش مال شماست. یک برش را بکشید و یک رابط را با پنج جنس ببینید.`)}</p>
            <div className="site-actions">
              <Button asChild size="lg"><a href={href("components")}>{say("See the components", "دیدن کامپوننت‌ها")}</a></Button>
              <span className="site-command" dir="ltr"><code>{INSTALL}</code><CopyButton text={INSTALL} copyLabel={say("Copy install command", "کپی فرمان نصب")} /></span>
            </div>
          </div>
        </div>
        <h2 className="site-hidden-heading">{say("One interface in five materials", "یک رابط با پنج جنس")}</h2>
        <CutStage dark={dark} radius={radius} />
      </section>
      <GlassTest dark={dark} />
      <SurfaceRules dark={dark} worn={surfaceStyle} onWear={onSurfaceStyleChange} />
      <GrayBand hue={hue} setHue={setHue} />
      <Later className="try-space"><TryWall /></Later>
      <Later className="charts-space"><ChartDay /></Later>
      <Mirror />
      <Ownership />
    </main></BrandContext>
  );
}
