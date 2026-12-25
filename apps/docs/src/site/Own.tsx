import { useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { CopyButton } from "@virtari-packages/react-copy-button";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { useBrand } from "./brand";
import { COMPONENT_COUNT } from "./catalog";
import { AI_COUNTS } from "./counts";
import { useSite } from "./useSite";

const INSTALL = "pnpm dlx virtari@latest init";
/** The React Native registry has its own address, which init saves in the project. */
const INSTALL_NATIVE = "npx virtari init --registry https://raw.githubusercontent.com/itstheilya/virtari-ui/main/native/registry.json";

const EDITS = {
  variant: ["solid", "soft", "outline", "ghost"],
  color: ["primary", "success", "danger", "contrast"],
  size: ["lg", "xl", "sm", "md"],
} as const;
type Edits = { [Key in keyof typeof EDITS]: number };
type Platform = "web" | "native";

/** The install command and the copied file, with three values you can press to change. */
export function Own() {
  const { say, href, number } = useSite();
  const brand = useBrand();
  const [platform, setPlatform] = useState<Platform>("web");
  const native = platform === "native";
  const command = native ? INSTALL_NATIVE : INSTALL;
  const [at, setAt] = useState<Edits>({ variant: 0, color: 0, size: 0 });
  const value = <Key extends keyof typeof EDITS>(key: Key) => EDITS[key][at[key]] as (typeof EDITS)[Key][number];
  const token = (key: keyof typeof EDITS) => (
    <span>{"      "}{key}="<button type="button" onClick={() => setAt(now => ({ ...now, [key]: (now[key] + 1) % EDITS[key].length }))}
      aria-label={say(`Change ${key}, now ${value(key)}`, `تغییر ${key}، اکنون ${value(key)}`)}>{value(key)}</button>"{"\n"}</span>
  );
  const facts: [string, string][] = [
    [number(COMPONENT_COUNT), say("React components", "کامپوننت ری‌اکت")],
    [number(AI_COUNTS.nativePackages), say("React Native packages", "پکیج ری‌اکت نیتیو")],
    [number(AI_COUNTS.skills), say("skills for AI coding tools, with an MCP server", "اسکیل برای ابزارهای کدنویسی هوش مصنوعی، با سرور MCP")],
  ];
  return (
    <section className="site-wrap sec own" aria-labelledby="own-title">
      <div className="own-copy">
        <h2 id="own-title">{say("Installed as source. Yours to edit.", "به‌صورت سورس نصب می‌شود. ویرایشش با شما.")}</h2>
        <p>{say("One command copies a component, its styles and only the parts it needs into your project. React Native has the same components with the same names and props, rebuilt for touch.", "یک فرمان، کامپوننت و استایل‌ها و فقط بخش‌های لازم را در پروژهٔ شما کپی می‌کند. ری‌اکت نیتیو همین کامپوننت‌ها را با همین نام‌ها و پراپ‌ها دارد که برای لمس از نو ساخته شده‌اند.")}</p>
      </div>
      <div className="own-desk" data-theme="dark" data-surface-style="tonal" style={brand.dark}>
        <div className="own-bar">
          <SegmentedControl size="sm" value={platform} onValueChange={next => setPlatform(next as Platform)} aria-label={say("Platform", "پلتفرم")}>
            <SegmentedControlItem value="web">React</SegmentedControlItem>
            <SegmentedControlItem value="native">React Native</SegmentedControlItem>
          </SegmentedControl>
        </div>
        <div className="own-command" dir="ltr"><code tabIndex={0} role="group" aria-label={say("Install command", "فرمان نصب")}>{command}</code>
          <CopyButton text={command} copyLabel={native ? say("Copy React Native install command", "کپی فرمان نصب ری‌اکت نیتیو") : say("Copy React install command", "کپی فرمان نصب ری‌اکت")} /></div>
        <div className="own-edit"><div><p className="own-hint">{say("Then press an underlined value:", "سپس یک مقدار زیرخط‌دار را فشار دهید:")}</p>
        <pre dir="ltr"><code>{`import { Button } from "${native ? "./src/virtari" : "./virtari"}/components/button";\n\nexport ${native ? "default " : ""}function App() {\n  return (\n    <Button\n`}{token("variant")}{token("color")}{token("size")}{"    >\n      "}{say("Book a table", "رزرو میز")}{"\n    </Button>\n  );\n}"}</code></pre></div>
        <div className="own-result" aria-live="polite"><Button variant={value("variant")} color={value("color")} size={value("size")}>{say("Book a table", "رزرو میز")}</Button></div></div>
      </div>
      <dl className="own-facts">{facts.map(([count, label]) => <div key={label}><dt>{count}</dt><dd>{label}</dd></div>)}</dl>
      <div className="site-actions">
        <Button asChild size="lg"><a href={href("installation")}>{say("Read the install guide", "راهنمای نصب")}</a></Button>
        <Button asChild size="lg" variant="ghost" color="contrast"><a href={href("ai-integration")}>{say("Set up AI tools", "راه‌اندازی ابزار هوش مصنوعی")}</a></Button>
      </div>
    </section>
  );
}
