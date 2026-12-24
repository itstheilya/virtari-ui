import { useMemo, useState, type CSSProperties } from "react";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CodeBlock } from "@virtari-packages/react-code";
import { CopyButton } from "@virtari-packages/react-copy-button";
import { InputField } from "@virtari-packages/react-input";
import { Label } from "@virtari-packages/react-label";
import { Progress } from "@virtari-packages/react-progress";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { IconArrowRight, IconChevronRight } from "@virtari-packages/react-icons";
import { formatOklch, gamutMap, generateColorScale, oklchToRgb, rgbToHex, type ColorStep } from "virtari-color-engine";
import { Logo } from "../components/branding/Logo";
import { COMPONENT_COUNT } from "./catalog";
import { CutStage } from "./CutStage";
import { Facets } from "./Facets";
import { SpecimenTile } from "./SpecimenTile";
import { SURFACES } from "./surfaces";
import { useSite } from "./useSite";

const INSTALL = "pnpm dlx virtari@latest init";

/* Lightness and chroma of the Virtari gray, steps 1 to 12. Only the hue moves. */
const LIGHT = [[.99, .002], [.975, .004], [.95, .006], [.925, .008], [.895, .01], [.86, .012], [.81, .014], [.735, .017], [.58, .02], [.53, .02], [.44, .018], [.2, .015]];
const DARK = [[.178, .008], [.21, .009], [.245, .01], [.275, .011], [.305, .012], [.345, .013], [.395, .014], [.46, .015], [.53, .016], [.585, .016], [.78, .012], [.94, .006]];
const BRANDS: [name: string, fa: string, hue: number][] = [["Virtari blue", "آبی ویرتاری", 265], ["Teal", "سبزآبی", 185], ["Clay", "آجری", 45], ["Rose", "گلی", 5], ["Violet", "بنفش", 300]];
const ROLES: [span: number, en: string, fa: string][] = [[2, "Canvas", "بوم"], [3, "Fills", "سطح کنترل"], [3, "Borders", "خط‌ها"], [2, "Solids and marks", "رنگ یکدست و نشانه"], [2, "Text", "متن"]];

function themeVariables(hue: number, theme: "light" | "dark") {
  const seed = rgbToHex(oklchToRgb(gamutMap({ l: .55, c: .2, h: hue })));
  const primary = generateColorScale(seed, theme);
  const style: Record<string, string> = { "--vds-neutral-hue": String(hue) };
  (theme === "light" ? LIGHT : DARK).forEach(([l, c], index) => {
    style[`--vds-color-neutral-${index + 1}`] = formatOklch({ l, c, h: hue });
    style[`--vds-color-primary-${index + 1}`] = primary[`${index + 1}` as ColorStep];
  });
  return style as CSSProperties;
}

function GrayBand() {
  const { say, pick, number } = useSite();
  const [hue, setHue] = useState(265);
  const light = useMemo(() => themeVariables(hue, "light"), [hue]);
  const dark = useMemo(() => themeVariables(hue, "dark"), [hue]);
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
          <p>{say("Every neutral in Virtari comes from one twelve-step scale that shares its hue with your brand. Change the hue and the whole gray moves with it. The lightness of each step stays put, so contrast does too.", "همهٔ خنثی‌های ویرتاری از یک مقیاس دوازده‌پله‌ای می‌آیند که فام آن همان فام برند شماست. فام را عوض کنید تا کل خاکستری همراهش شود. روشنایی هر پله ثابت می‌ماند و کنتراست هم همین‌طور.")}</p></div>
        <div className="gray-control">
          <div className="cut-row"><span id="hue-label">{say("Brand hue", "فام برند")}</span><output>{number(hue)}°</output></div>
          <Slider aria-label={say("Brand hue", "فام برند")} min={0} max={359} value={[hue]} onValueChange={([value]) => setHue(value)} />
          <div className="gray-brands">{BRANDS.map(([en, fa, value]) => <button key={value} type="button" aria-pressed={hue === value} onClick={() => setHue(value)}><i style={{ background: `oklch(.55 .19 ${value})` }} />{pick([en, fa])}</button>)}</div>
        </div>
      </div>
      <div className="gray-ramps" aria-hidden="true">
        {[light, dark].map((style, row) => <div key={row} className="gray-ramp" style={style}>{LIGHT.map((_, index) => <i key={index} style={{ background: `var(--vds-color-neutral-${index + 1})` }} />)}</div>)}
        <div className="gray-samples">{sample("light")}{sample("dark")}</div>
      </div>
      <ol className="gray-roles">{ROLES.map(([span, en, fa]) => <li key={en} style={{ flexGrow: span }}>{pick([en, fa])}</li>)}</ol>
    </section>
  );
}

function SurfaceRules({ dark }: { dark: boolean }) {
  const { say, pick } = useSite();
  return (
    <section className="site-wrap rules" aria-labelledby="rules-title">
      <h2 id="rules-title">{say("Each surface has its own color rules", "هر سطح، قاعدهٔ رنگ خودش را دارد")}</h2>
      <div className="rules-grid">
        {SURFACES.map(surface => (
          <article key={surface.id}>
            <div className="rules-shot" data-theme={dark ? "dark" : "light"} data-surface-style={surface.id} aria-hidden="true" inert>
              {surface.id.includes("glass") && <Facets />}
              <Card><CardContent><InputField label={say("Name", "نام")} defaultValue={say("Sara", "سارا")} /></CardContent></Card>
              <div className="cut-dock"><Button size="sm">{say("Save", "ذخیره")}</Button><Button size="sm" variant="ghost" color="contrast">{say("Cancel", "انصراف")}</Button></div>
            </div>
            <h3>{pick(surface.name)}</h3>
            <p className="rules-by">{pick(surface.by)}</p>
            <p>{pick(surface.why)}</p>
            <p className="rules-use">{pick(surface.use)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}

const WALL = ["button", "date-picker", "tabs", "switch", "command", "slider", "select", "card", "otp-input", "toast", "table", "tag-input", "accordion", "avatar"];

function Directions() {
  const { say } = useSite();
  const card = (dir: "ltr" | "rtl") => {
    const t = (en: string, fa: string) => dir === "rtl" ? fa : en;
    return (
      <div dir={dir} lang={dir === "rtl" ? "fa" : "en"} className="bidi-half">
        <Card>
          <CardHeader><div className="cut-row"><CardTitle>{t("Delivery", "ارسال")}</CardTitle><Badge color="success">{t("On time", "به‌موقع")}</Badge></div><CardDescription>{t("Order 4,218 arrives Monday", "سفارش ۴٬۲۱۸ دوشنبه می‌رسد")}</CardDescription></CardHeader>
          <CardContent>
            <Progress value={70} aria-label={t("Delivery", "ارسال")} />
            <div className="cut-row"><Label htmlFor={`door-${dir}`}>{t("Leave at the door", "تحویل پشت در")}</Label><Switch id={`door-${dir}`} defaultChecked /></div>
            <Button fullWidth rightSection={<IconArrowRight className="docs-directional-icon" size={18} />}>{t("Track the order", "پیگیری سفارش")}</Button>
          </CardContent>
        </Card>
      </div>
    );
  };
  return (
    <section className="bidi" aria-labelledby="bidi-title">
      <div className="site-wrap bidi-in">
        <div><h2 id="bidi-title">{say("Built in both directions", "ساخته‌شده برای هر دو جهت")}</h2><p>{say("Spacing, icons, sliders, keyboard arrows and swipes all follow the reading direction. Persian digits work in phone, code and number fields. This site runs in both languages.", "فاصله‌ها، آیکون‌ها، اسلایدرها، کلیدهای جهت و کشیدن‌ها همه از جهت خواندن پیروی می‌کنند. رقم فارسی در فیلد تلفن، کد و عدد کار می‌کند. همین سایت به هر دو زبان است.")}</p></div>
        <div className="bidi-pair" dir="ltr">{card("ltr")}{card("rtl")}</div>
      </div>
    </section>
  );
}

function Ownership() {
  const { say, href } = useSite();
  return (
    <section className="site-wrap own" aria-labelledby="own-title">
      <div className="own-copy">
        <h2 id="own-title">{say("The code is yours", "کد مال شماست")}</h2>
        <p>{say("Virtari copies source into your project: the component, its styles and only the parts it needs. Edit anything. There is no package to wait on.", "ویرتاری سورس را در پروژهٔ شما کپی می‌کند: خود کامپوننت، استایل‌ها و فقط بخش‌هایی که لازم دارد. هر چیزی را تغییر دهید و منتظر هیچ پکیجی نمانید.")}</p>
        <p>{say("Skills and a local MCP server teach AI coding tools the same components, tokens and rules, so what they write matches what you ship.", "اسکیل‌ها و یک سرور MCP محلی، همین کامپوننت‌ها، توکن‌ها و قاعده‌ها را به ابزارهای هوش مصنوعی یاد می‌دهند تا خروجی آن‌ها با محصول شما یکدست باشد.")}</p>
        <div className="site-actions"><Button asChild><a href={href("installation")}>{say("Read the install guide", "راهنمای نصب")}</a></Button><Button asChild variant="ghost" color="contrast"><a href={href("ai-integration")}>{say("Set up AI tools", "راه‌اندازی ابزار هوش مصنوعی")}</a></Button></div>
      </div>
      <div className="own-code" dir="ltr">
        <CodeBlock renderer="static" language="shell" filename={say("Terminal", "ترمینال")} code={`${INSTALL}\npnpm dlx virtari@latest add button card`} />
        <CodeBlock renderer="static" language="tsx" filename="App.tsx" code={'import { Button } from "./virtari/components/button";\n\nexport function App() {\n  return <Button variant="soft">Continue</Button>;\n}'} />
      </div>
    </section>
  );
}

export function Landing({ dark, radius }: { dark: boolean; radius?: string }) {
  const { say, href, number } = useSite();
  return (
    <main id="main" tabIndex={-1} className="landing">
      <section className="hero" aria-labelledby="hero-title">
        <div className="site-wrap hero-copy">
          <h1 id="hero-title">{say("Change the material. Keep the interface.", "جنس را عوض کنید. رابط همان می‌ماند.")}</h1>
          <div>
            <p>{say(`Virtari is a React design system of ${COMPONENT_COUNT} components you own as source. Each one works tonal, bordered, raised, in glass and in liquid glass.`, `ویرتاری یک دیزاین سیستم ری‌اکت با ${number(COMPONENT_COUNT)} کامپوننت است که سورسش مال شماست. هر کدام در حالت تنال، حاشیه‌دار، سایه‌دار، شیشه‌ای و شیشهٔ مایع کار می‌کند.`)}</p>
            <div className="site-actions">
              <Button asChild size="lg"><a href={href("components")}>{say("See the components", "دیدن کامپوننت‌ها")}</a></Button>
              <span className="site-command" dir="ltr"><code>{INSTALL}</code><CopyButton text={INSTALL} copyLabel={say("Copy install command", "کپی فرمان نصب")} /></span>
            </div>
          </div>
        </div>
        <CutStage dark={dark} radius={radius} />
      </section>
      <SurfaceRules dark={dark} />
      <GrayBand />
      <section className="site-wrap wall" aria-labelledby="wall-title">
        <div className="wall-head"><h2 id="wall-title">{say("Every part of a product, already drawn", "همهٔ اجزای یک محصول، آماده")}</h2>
          <Button asChild variant="soft" rightSection={<IconChevronRight className="docs-directional-icon" size={16} />}><a href={href("components")}>{say(`All ${COMPONENT_COUNT} components`, `هر ${number(COMPONENT_COUNT)} کامپوننت`)}</a></Button></div>
        <div className="wall-grid">{WALL.map(id => <SpecimenTile key={id} id={id} />)}</div>
      </section>
      <Directions />
      <Ownership />
    </main>
  );
}

export function SiteFooter() {
  const { say, href } = useSite();
  const columns: [string, [string, string][]][] = [
    [say("Start", "شروع"), [["installation", say("Install", "نصب")], ["introduction", say("Introduction", "معرفی")], ["guidelines", say("Guidelines", "راهنمای طراحی")]]],
    [say("Foundations", "پایه‌ها"), [["colors", say("Colors", "رنگ‌ها")], ["typography", say("Typography", "تایپوگرافی")], ["icons", say("Icons", "آیکون‌ها")]]],
    [say("Tools", "ابزارها"), [["color-generator", say("Color generator", "سازندهٔ رنگ")], ["gray-shade-maker", say("Gray shade maker", "سازندهٔ خاکستری")], ["ai-integration", say("AI tools", "ابزار هوش مصنوعی")]]],
  ];
  return (
    <footer className="site-footer">
      <div className="site-wrap">
        <div className="footer-brand"><Logo height={36} title="Virtari" /><p>{say("Open source under the MIT license.", "متن‌باز با مجوز MIT.")} <a href="https://github.com/itstheilya/virtari-ui">GitHub</a></p></div>
        {columns.map(([title, links]) => <nav key={title} aria-label={title}><h2>{title}</h2><ul>{links.map(([page, name]) => <li key={page}><a href={href(page)}>{name}</a></li>)}</ul></nav>)}
      </div>
    </footer>
  );
}
