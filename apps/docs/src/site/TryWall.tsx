import { useState, type CSSProperties } from "react";
import { Button } from "@virtari-packages/react-button";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { IconChevronRight } from "@virtari-packages/react-icons";
import { useTranslation } from "react-i18next";
import { COMPONENT_COUNT } from "./catalog";
import { SPECIMENS } from "./specimens";
import { useSite } from "./useSite";

type Hint = [id: string, en: string, fa: string];
const VERBS: { id: string; name: [string, string]; items: Hint[] }[] = [
  { id: "press", name: ["Press", "فشار"], items: [
    ["button", "The shape answers before you let go.", "پیش از رها کردن پاسخ می‌دهد."],
    ["toggle", "Each one keeps its own state.", "هر کدام حالت خودش را نگه می‌دارد."],
    ["accordion", "Grows to the real content.", "تا اندازهٔ واقعی محتوا باز می‌شود."],
    ["checkbox", "The whole label is the target.", "تمام برچسب قابل کلیک است."]] },
  { id: "slide", name: ["Drag", "کشیدن"], items: [
    ["switch", "Take the thumb across, or press it.", "دستگیره را ببرید آن طرف، یا فشارش دهید."],
    ["slider", "Home and End jump to the limits.", "Home و End به دو سر می‌پرند."],
    ["drawer", "Open it, then throw it down.", "بازش کنید و به پایین پرتش کنید."],
    ["scroll-area", "Drag the thumb or use the wheel.", "دستگیره را بکشید یا چرخ ماوس."]] },
  { id: "type", name: ["Type", "تایپ"], items: [
    ["otp-input", "Paste a full code into any box.", "کد کامل را در هر خانه بچسبانید."],
    ["tag-input", "Type a word and press Enter.", "کلمه‌ای بنویسید و Enter بزنید."],
    ["phone-input", "Persian and Latin digits work.", "رقم فارسی و لاتین کار می‌کند."],
    ["textarea", "Resize it from the corner.", "از گوشه اندازه‌اش را عوض کنید."]] },
  { id: "pick", name: ["Pick", "انتخاب"], items: [
    ["select", "Open it and type a letter to jump.", "بازش کنید و با یک حرف بپرید."],
    ["date-picker", "Arrows move by day.", "کلیدهای جهت روزبه‌روز می‌رود."],
    ["radio-group", "One stop for Tab, arrows inside.", "با Tab یک توقف، داخلش جهت‌ها."],
    ["language-picker", "Each language in its own name.", "هر زبان با نام خودش."]] },
  { id: "open", name: ["Open", "باز کردن"], items: [
    ["dialog", "Focus moves in, and returns.", "فوکوس داخل می‌رود و برمی‌گردد."],
    ["dropdown-menu", "Works with arrows and letters.", "با کلیدهای جهت و حروف کار می‌کند."],
    ["popover", "Opens on the side that has room.", "سمتی باز می‌شود که جا هست."],
    ["tooltip", "Point at it, or reach it with Tab.", "رویش بروید یا با Tab به آن برسید."]] },
];

/** Choose what your hand does and four working components answer, side by side. One choice, nothing under it. */
export function TryWall() {
  const { say, pick, href, number } = useSite();
  const { t } = useTranslation();
  const [verb, setVerb] = useState("press");
  const { items } = VERBS.find(entry => entry.id === verb)!;
  return (
    <section className="site-wrap sec wall" aria-labelledby="wall-title">
      <div className="sec-head">
        <div>
          <h2 id="wall-title">{say("Every one of them is live.", "همه‌شان زنده‌اند.")}</h2>
          <p>{say("Choose what your hand does, then try it.", "بگویید دستتان چه کار می‌کند، بعد امتحان کنید.")}</p>
        </div>
        <Button asChild variant="soft" rightSection={<IconChevronRight className="docs-directional-icon" size={16} />}><a href={href("components")}>{say(`All ${COMPONENT_COUNT} components`, `هر ${number(COMPONENT_COUNT)} کامپوننت`)}</a></Button>
      </div>
      <div className="panel wall-panel">
        <SegmentedControl className="wall-verbs" size="lg" fullWidth value={verb} onValueChange={setVerb} aria-label={say("What your hand does", "کاری که دست می‌کند")}>
          {VERBS.map(entry => <SegmentedControlItem key={entry.id} value={entry.id}>{pick(entry.name)}</SegmentedControlItem>)}
        </SegmentedControl>
        <ul className="wall-cells" key={verb}>{items.map(([id, en, fa]) => (
          <li key={id} data-try={id}>
            <div className="well" style={{ "--fit": SPECIMENS[id].fit } as CSSProperties}>{SPECIMENS[id].render()}</div>
            <p><a href={href(id)}>{t(`nav:${id}`)}</a> {say(en, fa)}</p>
          </li>
        ))}</ul>
      </div>
    </section>
  );
}
