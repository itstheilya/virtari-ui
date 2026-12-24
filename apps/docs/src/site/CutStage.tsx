import { useEffect, useId, useRef, useState, type CSSProperties, type Dispatch, type SetStateAction } from "react";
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
import { Mesh, type MeshName } from "./Mesh";
import { Seam } from "./Seam";
import { SURFACES } from "./surfaces";
import { useBrand } from "./brand";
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

const GAP = 3;
const EVEN = [20, 40, 60, 80];

/** Opens one slice and folds the others beside it. */
function opened(index: number) {
  const thin = 9;
  return EVEN.map((_, cut) => (cut < index ? (cut + 1) * thin : 100 - (SURFACES.length - 1 - cut) * thin));
}

/** Moves one cut and pushes its neighbors along, so slices never cross. */
function push(cuts: number[], index: number, value: number) {
  const next = [...cuts];
  next[index] = value;
  for (let i = index + 1; i < next.length; i++) next[i] = Math.max(next[i], next[i - 1] + GAP);
  for (let i = index - 1; i >= 0; i--) next[i] = Math.min(next[i], next[i + 1] - GAP);
  return next;
}

const BACKDROPS: Partial<Record<SurfaceStyle, MeshName>> = { glass: "molten", "liquid-glass": "film" };

/** One interface, rendered once per surface mode and cut along the slope of the logo.
 *  The visitor drags the cuts. State is shared, so a change in one slice shows in all. */
export function CutStage({ dark, radius }: { dark: boolean; radius?: string }) {
  const { pick, say } = useSite();
  const brand = useBrand();
  const stage = useRef<HTMLDivElement>(null);
  const [cuts, setCuts] = useState(EVEN);
  const [demo, setDemo] = useState<Demo>({ done: ["copy", "price"], view: "month", budget: 124, share: true, quiet: false, dock: 0 });

  /* Starts as five equal materials, then opens one: the page explains its idea once. */
  useEffect(() => {
    const timer = window.setTimeout(() => setCuts(now => (now === EVEN ? opened(3) : now)), 650);
    return () => window.clearTimeout(timer);
  }, []);

  const edges = [0, ...cuts, 100];
  const widths = SURFACES.map((_, index) => edges[index + 1] - edges[index]);
  const openIndex = cuts === EVEN ? 3 : widths.indexOf(Math.max(...widths));
  const active = SURFACES[openIndex].id;

  /* Bends the picture at the glass edges while the liquid slice is the open one. Moving a cut
     repaints every lens, so they step aside during a drag and return after it. */
  const lenses = useRef<{ on(): void; off(): void } | null>(null);
  useEffect(() => {
    if (active !== "liquid-glass") return;
    let left = false;
    void import("./refraction").then(({ enableLiquidGlass }) => {
      const slice = stage.current?.querySelector<HTMLElement>('.cut-slice[data-surface-style="liquid-glass"]');
      if (!slice || left) return;
      let stop: (() => void) | undefined;
      lenses.current = { on() { stop ??= enableLiquidGlass(slice); }, off() { stop?.(); stop = undefined; } };
      lenses.current.on();
    });
    return () => { left = true; lenses.current?.off(); lenses.current = null; };
  }, [active]);

  /* Each cut is written on the two slices it touches and on its own handle, never on a shared
     parent: an inherited value would restyle five whole interfaces on every pointer move. */
  function paint(next: number[]) {
    const [slices, seams] = [".cut-slice", ".seam"].map(selector => stage.current!.querySelectorAll<HTMLElement>(selector));
    next.forEach((cut, index) => {
      slices[index].style.setProperty("--to", `${cut}%`);
      slices[index + 1].style.setProperty("--from", `${cut}%`);
      seams[index].style.setProperty("--at", `${cut}%`);
    });
  }

  return (
    <div className="cut-stage" ref={stage}>
      {SURFACES.map((surface, index) => {
        const open = index === openIndex;
        const backdrop = BACKDROPS[surface.id];
        /* Neighbors alternate between light and dark; the open slice follows the site theme. */
        const night = (index - openIndex) % 2 === 0 ? dark : !dark;
        return (
          <div key={surface.id} className="cut-slice" data-theme={night ? "dark" : "light"} data-surface-style={surface.id} data-radius={radius}
            data-current={open || undefined} onClick={open ? undefined : () => setCuts(opened(index))}
            style={{ ...brand[night ? "dark" : "light"], "--from": index === 0 ? "-40%" : `${cuts[index - 1]}%`, "--to": index === cuts.length ? "140%" : `${cuts[index]}%` } as CSSProperties}>
            {backdrop && <Mesh name={backdrop} />}
            <div inert={!open}><DemoInterface demo={demo} setDemo={setDemo} /></div>
          </div>
        );
      })}
      {cuts.map((cut, index) => (
        <Seam key={index} stage={stage} value={cut} min={GAP * (index + 1)} max={100 - GAP * (cuts.length - index)}
          label={say(`Cut between ${SURFACES[index].name[0]} and ${SURFACES[index + 1].name[0]}`, `برش میان ${SURFACES[index].name[1]} و ${SURFACES[index + 1].name[1]}`)}
          onMove={value => { lenses.current?.off(); paint(push(cuts, index, value)); }}
          onCommit={value => { setCuts(push(cuts, index, value)); lenses.current?.on(); }} />
      ))}
      <div className="cut-tabs">
        <SegmentedControl value={active} onValueChange={value => setCuts(opened(SURFACES.findIndex(surface => surface.id === value)))} aria-label={say("Surface style", "سبک سطح")}>
          {SURFACES.map(surface => <SegmentedControlItem key={surface.id} value={surface.id}>{pick(surface.name)}</SegmentedControlItem>)}
        </SegmentedControl>
      </div>
    </div>
  );
}
