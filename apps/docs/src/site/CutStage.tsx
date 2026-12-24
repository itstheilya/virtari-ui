import { useId, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react";
import { Avatar } from "@virtari-packages/react-avatar";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CheckboxField } from "@virtari-packages/react-checkbox";
import { Input } from "@virtari-packages/react-input";
import { Label } from "@virtari-packages/react-label";
import { Progress } from "@virtari-packages/react-progress";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { IconCalendar, IconHome, IconMessageCircle, IconPlus, IconSearch } from "@virtari-packages/react-icons";
import type { SurfaceStyle } from "../App";
import { Facets } from "./Facets";
import { SURFACES } from "./surfaces";
import { useSite } from "./useSite";

type Demo = { done: string[]; view: string; budget: number; share: boolean; quiet: boolean; dock: number };
type DemoProps = { demo: Demo; setDemo: Dispatch<SetStateAction<Demo>> };

const TASKS: [id: string, en: string, fa: string, who: string][] = [
  ["copy", "Approve the launch copy", "تأیید متن معرفی", "SA"],
  ["price", "Set prices for Europe", "قیمت‌گذاری برای اروپا", "MK"],
  ["film", "Cut the 30-second film", "تدوین فیلم ۳۰ ثانیه‌ای", "LO"],
  ["press", "Send the press kit", "ارسال بستهٔ خبری", "NR"],
];

function DemoInterface({ demo, setDemo }: DemoProps) {
  const id = useId();
  const { say, number } = useSite();
  const set = (change: Partial<Demo>) => setDemo(previous => ({ ...previous, ...change }));
  const share = Math.round((demo.done.length / TASKS.length) * 100);
  return (
    <div className="cut-ui">
      <Card className="cut-tasks">
        <CardHeader>
          <div className="cut-row"><CardTitle>{say("Launch week", "هفتهٔ عرضه")}</CardTitle><Badge color={share === 100 ? "success" : "primary"} variant="soft">{number(demo.done.length)} / {number(TASKS.length)}</Badge></div>
          <CardDescription>{say("Friday 12 March, 9:00", "جمعه ۲۱ اسفند، ساعت ۹")}</CardDescription>
        </CardHeader>
        <CardContent>
          <Progress value={share} size="sm" aria-label={say("Tasks done", "کارهای انجام‌شده")} />
          <ul className="cut-list">
            {TASKS.map(([key, en, fa, who]) => (
              <li key={key}>
                <CheckboxField label={say(en, fa)} checked={demo.done.includes(key)}
                  onCheckedChange={on => set({ done: on ? [...demo.done, key] : demo.done.filter(item => item !== key) })} />
                <Avatar size="xs" fallback={who} colorKey={who} />
              </li>
            ))}
          </ul>
          <Button fullWidth onClick={() => set({ done: share === 100 ? [] : TASKS.map(task => task[0]) })}>{share === 100 ? say("Start again", "شروع دوباره") : say("Finish all", "پایان همه")}</Button>
        </CardContent>
      </Card>
      <Card className="cut-budget">
        <CardHeader>
          <CardDescription>{say("Launch budget", "بودجهٔ عرضه")}</CardDescription>
          <p className="cut-figure">{say("€", "")}{number(demo.budget * 100)}{say("", " یورو")}</p>
        </CardHeader>
        <CardContent>
          <Slider aria-label={say("Budget", "بودجه")} min={10} max={240} value={[demo.budget]} onValueChange={([budget]) => set({ budget })} />
          <SegmentedControl fullWidth value={demo.view} onValueChange={view => set({ view })} aria-label={say("Period", "بازه")}>
            <SegmentedControlItem value="week">{say("Week", "هفته")}</SegmentedControlItem>
            <SegmentedControlItem value="month">{say("Month", "ماه")}</SegmentedControlItem>
            <SegmentedControlItem value="year">{say("Year", "سال")}</SegmentedControlItem>
          </SegmentedControl>
        </CardContent>
      </Card>
      <Card className="cut-invite">
        <CardContent>
          <div className="cut-field"><Label htmlFor={`${id}-mail`}>{say("Invite by email", "دعوت با ایمیل")}</Label><Input id={`${id}-mail`} type="email" placeholder="sara@example.com" /></div>
          <div className="cut-row"><Label htmlFor={`${id}-share`}>{say("Share with clients", "اشتراک با مشتری‌ها")}</Label><Switch id={`${id}-share`} checked={demo.share} onCheckedChange={value => set({ share: value })} /></div>
          <div className="cut-row"><Label htmlFor={`${id}-quiet`}>{say("Quiet hours", "ساعت‌های بی‌صدا")}</Label><Switch id={`${id}-quiet`} checked={demo.quiet} onCheckedChange={value => set({ quiet: value })} /></div>
        </CardContent>
      </Card>
      <div className="cut-dock" role="group" aria-label={say("Quick actions", "کارهای سریع")}>
        {[[IconHome, "Home", "خانه"], [IconSearch, "Search", "جست‌وجو"], [IconCalendar, "Calendar", "تقویم"], [IconMessageCircle, "Messages", "پیام‌ها"]].map(([Icon, en, fa], index) => {
          const Glyph = Icon as typeof IconHome;
          return <Button key={en as string} variant={demo.dock === index ? "soft" : "ghost"} color={demo.dock === index ? "primary" : "contrast"} size="xl" aria-label={say(en as string, fa as string)} aria-pressed={demo.dock === index} onClick={() => set({ dock: index })}><Glyph size={20} /></Button>;
        })}
        <Button size="xl" aria-label={say("New task", "کار تازه")}><IconPlus size={20} /></Button>
      </div>
    </div>
  );
}

const WEIGHT = 5.4;

/** One interface, rendered once per surface mode and cut along the slope of the logo.
 *  State is shared, so a change in one slice shows in all of them. */
export function CutStage({ dark, radius }: { dark: boolean; radius?: string }) {
  const { pick, say } = useSite();
  const [active, setActive] = useState<SurfaceStyle>("glass");
  const [demo, setDemo] = useState<Demo>({ done: ["copy", "price"], view: "month", budget: 124, share: true, quiet: false, dock: 0 });
  const total = SURFACES.length - 1 + WEIGHT;
  const activeIndex = SURFACES.findIndex(surface => surface.id === active);
  let cursor = 0;
  const slices = SURFACES.map((surface, index) => {
    const start = cursor;
    cursor += (surface.id === active ? WEIGHT : 1) / total * 100;
    /* Neighbors alternate between light and dark; the open slice follows the site theme. */
    const theme = (index - activeIndex) % 2 === 0 ? dark : !dark;
    return { surface, theme: theme ? "dark" : "light", start: index === 0 ? -40 : start, end: index === SURFACES.length - 1 ? 140 : cursor };
  });
  return (
    <div className="cut-stage">
      {slices.map(({ surface, theme, start, end }) => (
        <div key={surface.id} className="cut-slice" data-theme={theme} data-surface-style={surface.id} data-radius={radius}
          data-current={surface.id === active || undefined} style={{ "--from": `${start}%`, "--to": `${end}%` } as CSSProperties}
          onClick={surface.id === active ? undefined : () => setActive(surface.id)}>
          {(surface.id === "glass" || surface.id === "liquid-glass") && <Facets />}
          <div inert={surface.id !== active}><DemoInterface demo={demo} setDemo={setDemo} /></div>
        </div>
      ))}
      <div className="cut-tabs">
        <SegmentedControl value={active} onValueChange={value => setActive(value as SurfaceStyle)} aria-label={say("Surface style", "سبک سطح")}>
          {SURFACES.map(surface => <SegmentedControlItem key={surface.id} value={surface.id}>{pick(surface.name)}</SegmentedControlItem>)}
        </SegmentedControl>
      </div>
    </div>
  );
}
