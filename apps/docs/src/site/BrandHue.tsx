import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { Progress } from "@virtari-packages/react-progress";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { seedFor, STEPS, useBrand } from "./brand";
import { useSite } from "./useSite";

const BRANDS = ([["Blue", "آبی", 265], ["Teal", "سبزآبی", 185], ["Clay", "آجری", 45], ["Rose", "گلی", 5], ["Violet", "بنفش", 300]] as const).map(([en, fa, hue]) => ({ name: [en, fa] as const, hue, seed: seedFor(hue) }));
const steps = Array.from({ length: STEPS }, (_, index) => index + 1);

/** One number retints the page: the gray scale shares its hue with the brand color. */
export function BrandHue({ hue, setHue }: { hue: number; setHue: (hue: number) => void }) {
  const { say, pick, number } = useSite();
  const brand = useBrand();
  return (
    <section className="site-wrap sec hue" aria-labelledby="hue-title">
      <div className="hue-copy">
        <h2 id="hue-title">{say("Turn one hue. Every color follows.", "یک فام را بچرخانید. همهٔ رنگ‌ها می‌آیند.")}</h2>
        <p>{say("The grays share their hue with your brand color, so one number retints this whole page. Lightness never moves, so contrast holds in light and dark.", "خاکستری‌ها فام خود را از رنگ برند می‌گیرند، پس یک عدد کل این صفحه را رنگ می‌کند. روشنایی ثابت می‌ماند و کنتراست در روشن و تیره حفظ می‌شود.")}</p>
        <div className="hue-control">
          <div className="hue-value"><span>{say("Brand hue", "فام برند")}</span><output>{number(hue)}°</output></div>
          <Slider aria-label={say("Brand hue", "فام برند")} min={0} max={359} value={[hue]} onValueChange={([value]) => setHue(value)} />
          <div className="hue-brands">{BRANDS.map(brand => (
            <Button key={brand.hue} size="sm" variant="outline" color="contrast" aria-pressed={hue === brand.hue} onClick={() => setHue(brand.hue)} leftSection={<i style={{ background: brand.seed }} />}>{pick(brand.name)}</Button>
          ))}</div>
        </div>
      </div>
      <div className="hue-themes">
        {(["light", "dark"] as const).map(theme => (
          <div key={theme} className="hue-theme" data-theme={theme} data-surface-style="tonal" style={brand[theme]}>
            {(["neutral", "primary"] as const).map(scale => (
              <div key={scale} className="hue-ramp" role="img" aria-label={scale === "neutral" ? say(`Gray scale, ${theme}`, `مقیاس خاکستری، ${theme === "light" ? "روشن" : "تیره"}`) : say(`Brand scale, ${theme}`, `مقیاس برند، ${theme === "light" ? "روشن" : "تیره"}`)}>
                {steps.map(step => <i key={step} style={{ background: `var(${"--vds-color-" + scale}-${step})` }} />)}
              </div>
            ))}
            <div className="hue-sample">
              <Button size="sm">{say("Save", "ذخیره")}</Button>
              <Badge color="primary">{theme === "light" ? say("Light", "روشن") : say("Dark", "تیره")}</Badge>
              <Progress value={64} size="sm" aria-label={say("Storage used", "فضای استفاده‌شده")} />
              <Switch defaultChecked aria-label={say("Sample switch", "کلید نمونه")} />
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
