import { useState } from "react";
import { Button } from "@virtari-packages/react-button";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { IconChevronRight } from "@virtari-packages/react-icons";
import { useTranslation } from "react-i18next";
import { CATALOG, COMPONENT_COUNT } from "./catalog";
import { GooPick } from "./Goo";
import { SPECIMENS } from "./specimens";
import { useSite } from "./useSite";

type Hint = [id: string, en: string, fa: string];
const VERBS: { id: string; name: [string, string]; items: Hint[] }[] = [
  { id: "press", name: ["Press", "فشار"], items: [
    ["button", "Press and hold. The shape answers before you let go.", "فشار دهید و نگه دارید. دکمه پیش از رها کردن پاسخ می‌دهد."],
    ["toggle", "Each one keeps its own state.", "هر کدام حالت خودش را نگه می‌دارد."],
    ["switch", "Click it, or focus it and press Space.", "کلیک کنید، یا رویش بروید و Space بزنید."],
    ["checkbox", "The whole label is the target.", "تمام برچسب قابل کلیک است."]] },
  { id: "slide", name: ["Drag", "کشیدن"], items: [
    ["tabs", "Hold the selected tab and slide it along.", "تب انتخاب‌شده را نگه دارید و بکشید."],
    ["slider", "Two handles. Home and End jump to the limits.", "دو دستگیره. Home و End به دو سر می‌پرند."],
    ["drawer", "Open it, then throw it down to close.", "بازش کنید، بعد به پایین پرتش کنید تا بسته شود."],
    ["scroll-area", "Drag the thumb, the wheel still works.", "دستگیره را بکشید؛ چرخ ماوس هم کار می‌کند."]] },
  { id: "type", name: ["Type", "تایپ"], items: [
    ["otp-input", "Paste a full code into any box.", "کد کامل را در هر خانه‌ای بچسبانید."],
    ["tag-input", "Type a word and press Enter.", "کلمه‌ای بنویسید و Enter بزنید."],
    ["phone-input", "Persian and Latin digits both work.", "رقم فارسی و لاتین هر دو کار می‌کند."],
    ["textarea", "Resize it from the corner.", "از گوشه اندازه‌اش را تغییر دهید."]] },
  { id: "pick", name: ["Pick", "انتخاب"], items: [
    ["select", "Open it and type a letter to jump.", "بازش کنید و با یک حرف بپرید."],
    ["date-picker", "Arrow keys move by day, Page Up by month.", "کلیدهای جهت روزبه‌روز و Page Up ماه‌به‌ماه می‌رود."],
    ["radio-group", "One stop for Tab, arrows inside.", "با Tab یک توقف، داخلش با کلیدهای جهت."],
    ["segmented-control", "The indicator travels to your choice.", "نشانگر به سمت انتخاب شما می‌رود."]] },
  { id: "open", name: ["Open", "باز کردن"], items: [
    ["dialog", "Focus moves in, and returns when it closes.", "فوکوس داخل می‌رود و با بستن برمی‌گردد."],
    ["dropdown-menu", "Works with arrows and first letters.", "با کلیدهای جهت و حرف اول کار می‌کند."],
    ["popover", "Finds room on the side that has it.", "سمتی باز می‌شود که جا هست."],
    ["accordion", "Height animates to the real content.", "ارتفاع تا اندازهٔ واقعی محتوا حرکت می‌کند."]] },
];

/** One working component at a time, chosen by what your hand does, then the way to all of them. */
export function TryWall() {
  const { say, pick, href, number } = useSite();
  const { t } = useTranslation();
  const [verb, setVerb] = useState("press");
  const [chosen, setChosen] = useState<Record<string, string>>({});
  const { items } = VERBS.find(entry => entry.id === verb)!;
  const [id, en, fa] = items.find(item => item[0] === chosen[verb]) ?? items[0];
  return (
    <section className="site-wrap sec wall" aria-labelledby="wall-title">
      <div className="panel wall-panel">
        <div className="wall-copy">
          <h2 id="wall-title">{say("Every one of them is live.", "همه‌شان زنده‌اند.")}</h2>
          <p>{say("Pick what your hand wants to do, then do it.", "انتخاب کنید دستتان چه کاری بکند، بعد انجامش دهید.")}</p>
          <SegmentedControl className="wall-verbs" fullWidth value={verb} onValueChange={setVerb} aria-label={say("Interaction", "نوع تعامل")}>
            {VERBS.map(entry => <SegmentedControlItem key={entry.id} value={entry.id}>{pick(entry.name)}</SegmentedControlItem>)}
          </SegmentedControl>
          <GooPick label={say("Component", "کامپوننت")} value={id} onChange={next => setChosen(now => ({ ...now, [verb]: next }))}
            options={items.map(([item]) => ({ id: item, label: t(`nav:${item}`) }))} />
          <p className="wall-hint" aria-live="polite">{say(en, fa)} <a href={href(id)}>{say("Read the docs", "مستندات")}</a></p>
        </div>
        <div className="well" data-try={id} key={id}>{SPECIMENS[id].render()}</div>
      </div>
      <nav className="index" aria-label={say("All components by group", "همهٔ کامپوننت‌ها به تفکیک گروه")}>
        <ul>{CATALOG.map(group => (
          <li key={group.groupKey}><a href={href("components")}><span>{t(group.groupKey)}</span><em>{number(group.items.length)}</em></a></li>
        ))}</ul>
        <Button asChild variant="soft" rightSection={<IconChevronRight className="docs-directional-icon" size={16} />}><a href={href("components")}>{say(`All ${COMPONENT_COUNT} components`, `هر ${number(COMPONENT_COUNT)} کامپوننت`)}</a></Button>
      </nav>
    </section>
  );
}
