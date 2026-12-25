import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { ColorRing } from "@virtari-packages/react-color-ring";
import { Progress } from "@virtari-packages/react-progress";
import { Switch } from "@virtari-packages/react-switch";
import { seedFor, STEPS } from "./brand";
import { brandHue, useChosenHue } from "./hue";
import { useSite } from "./useSite";

const BRANDS = ([["Violet", "بنفش", 292], ["Blue", "آبی", 255], ["Teal", "سبزآبی", 185], ["Lime", "لیمویی", 128], ["Clay", "آجری", 45], ["Rose", "گلی", 5]] as const).map(([en, fa, hue]) => ({ name: [en, fa] as const, hue, seed: seedFor(hue) }));
const steps = Array.from({ length: STEPS }, (_, index) => index + 1);

/** One turn retints the page: the gray scale shares its hue with the brand color, and so does the light in the room. */
export function BrandHue() {
  const { say, pick, number } = useSite();
  const hue = useChosenHue();
  return (
    <section className="site-wrap sec hue" aria-labelledby="hue-title">
      <div className="panel hue-panel">
        <div className="hue-copy">
          <h2 id="hue-title">{say("Turn the color. The room follows.", "رنگ را بچرخانید. همه‌چیز دنبالش می‌آید.")}</h2>
          <p>{say("The grays share their hue with your brand color, so one turn retints this whole page and the light behind it. Lightness never moves, so contrast holds in light and dark.", "خاکستری‌ها فام خود را از رنگ برند می‌گیرند، پس یک چرخش کل این صفحه و نور پشتش را رنگ می‌کند. روشنایی ثابت می‌ماند و کنتراست در روشن و تیره حفظ می‌شود.")}</p>
        </div>
        <ColorRing className="hue-ring" size="lg" label={say("Brand hue", "فام برند")} formatValue={shown => `${number(shown)}°`} value={hue} onValueCommit={brandHue.choose} onTurn={brandHue.turn} onTurnEnd={brandHue.rest} />
        <div className="hue-side">
          <div className="hue-brands">{BRANDS.map(preset => (
            <Button key={preset.hue} size="sm" variant="outline" color="contrast" aria-pressed={hue === preset.hue} onClick={() => brandHue.choose(preset.hue)} leftSection={<i style={{ background: preset.seed }} />}>{pick(preset.name)}</Button>
          ))}</div>
          <div className="hue-themes">
            {(["light", "dark"] as const).map(theme => (
              <div key={theme} className="hue-theme" data-theme={theme} data-surface-style="tonal">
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
        </div>
      </div>
    </section>
  );
}
