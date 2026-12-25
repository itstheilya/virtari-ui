import { Shader, cloth, current, edge, filings, level, melt, portal, pull, relief, reveal, ripple, stir, strata, swipe, trail, voice, type ShaderDefinition, type ShaderPaletteName } from "@virtari-packages/react-shaders";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CodeBlock } from "@virtari-packages/react-code";
import { Label } from "@virtari-packages/react-label";
import { Cluster, Stack } from "@virtari-packages/react-layout";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Slider } from "@virtari-packages/react-slider";
import { Heading, Text } from "@virtari-packages/react-text";
import { useId, useRef, useState, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Section } from "../components";
import { useSite } from "../site/useSite";

const TOUCH: readonly ShaderDefinition[] = [ripple, trail, stir, relief, cloth, filings];
const SCROLL: readonly (readonly [shader: ShaderDefinition, palette: ShaderPaletteName])[] = [[portal, "dusk"], [strata, "brand"]];

/**
 * Numbers that spring to their targets. `read` goes to `params`, which calls it once on every frame,
 * so the picture follows without a render. Under reduced motion the numbers arrive at once.
 */
function useSprings<K extends string>(start: Record<K, number>, stiffness = 170, damping = 20) {
  const [springs] = useState(() => {
    const keys = Object.keys(start) as K[];
    const now = { ...start }, target = { ...start }, speed = Object.fromEntries(keys.map((key) => [key, 0])) as Record<K, number>;
    let before = 0;
    return {
      now, target, speed,
      /** Puts a number there without a spring, as while a finger holds it. */
      hold(key: K, value: number) { now[key] = target[key] = value; speed[key] = 0; },
      read() {
        const time = performance.now(), passed = Math.min(0.05, before ? (time - before) / 1000 : 0);
        before = time;
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        for (const key of keys) {
          if (calm) { now[key] = target[key]; speed[key] = 0; continue; }
          for (let left = passed; left > 0; left -= 0.008) {
            const step = Math.min(left, 0.008);
            speed[key] += (stiffness * (target[key] - now[key]) - damping * speed[key]) * step;
            now[key] += speed[key] * step;
          }
          if (Math.abs(target[key] - now[key]) < 0.0005 && Math.abs(speed[key]) < 0.005) { now[key] = target[key]; speed[key] = 0; }
        }
        return now;
      },
    };
  });
  return springs;
}

/** Where a pointer is in its element, 0 to 1 from the top start corner. */
function placeOf(event: ReactPointerEvent<HTMLElement>): { x: number; y: number } {
  const box = event.currentTarget.getBoundingClientRect(), x = (event.clientX - box.left) / box.width;
  return { x: getComputedStyle(event.currentTarget).direction === "rtl" ? 1 - x : x, y: (event.clientY - box.top) / box.height };
}

function Demo({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>{title}</CardTitle>
        <CardDescription>{note}</CardDescription>
      </CardHeader>
      <CardContent><Stack gap="md">{children}</Stack></CardContent>
    </Card>
  );
}

function SwipeRow() {
  const { say } = useSite();
  const springs = useSprings({ reach: 0, y: 0.5, speed: 0, commit: 0 });
  const start = useRef<number | null>(null), row = useRef<HTMLDivElement>(null);
  /** The track before the row opens by the number the shader draws, so the liquid stays at the edge of the row. */
  function follow() {
    const now = springs.read();
    row.current?.style.setProperty("--shaders-reach", `${100 * Math.max(0, now.reach)}%`);
    return now;
  }
  const [archived, setArchived] = useState(false);
  function settle(done: boolean) {
    start.current = null;
    springs.target.reach = done ? 1 : 0;
    springs.target.commit = done ? 1 : 0;
    springs.target.speed = 0;
    setArchived(done);
  }
  return (
    <Demo title={say("Swipe a row", "کشیدن یک ردیف")} note={say("swipe fills the space behind the row. Drag it sideways past the middle, or use the button.", "swipe جای پشت ردیف را پر می‌کند. آن را از نیمه رد کنید یا دکمه را بزنید.")}>
      <Shader
        shader={swipe} strength="vivid" motion="still" params={follow} ref={row} className="shaders-swipe"
        onPointerDown={(event) => { start.current = placeOf(event).x - springs.now.reach; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => {
          if (start.current === null) return;
          const place = placeOf(event), reach = Math.min(1, Math.max(0, place.x - start.current));
          springs.target.speed = Math.min(1, Math.max(-1, (reach - springs.now.reach) * 12));
          springs.hold("reach", reach);
          springs.target.y = place.y;
        }}
        onPointerUp={() => start.current !== null && settle(springs.now.reach > 0.5)}
        onPointerCancel={() => settle(archived)}
      >
        <div className="shaders-swipe-row"><Text weight="medium">{say("Notes from Monday", "یادداشت‌های دوشنبه")}</Text></div>
      </Shader>
      <Cluster justify="between" align="center" gap="sm">
        <Text tone="muted" aria-live="polite">{archived ? say("Archived", "بایگانی شد") : say("In the inbox", "در صندوق ورودی")}</Text>
        <Button size="sm" variant="soft" color="contrast" onClick={() => settle(!archived)}>{archived ? say("Undo", "برگرداندن") : say("Archive", "بایگانی")}</Button>
      </Cluster>
    </Demo>
  );
}

function PullToRefresh() {
  const { say } = useSite();
  const springs = useSprings({ pull: 0, busy: 0 }, 150, 18);
  const start = useRef<number | null>(null);
  const [busy, setBusy] = useState(false);
  function refresh() {
    start.current = null;
    if (busy) return;
    setBusy(true);
    springs.target.pull = 1;
    springs.target.busy = 1;
    window.setTimeout(() => { springs.target.pull = 0; springs.target.busy = 0; setBusy(false); }, 2600);
  }
  return (
    <Demo title={say("Pull to refresh", "کشیدن برای تازه‌سازی")} note={say("pull is a drop that lets go and becomes the loader. Drag down in the frame, or use the button.", "pull قطره‌ای است که جدا می‌شود و خودش لودر می‌شود. در کادر رو به پایین بکشید یا دکمه را بزنید.")}>
      <Shader
        shader={pull} strength="vivid" motion={busy ? "auto" : "still"} params={springs.read} className="shaders-pull"
        onPointerDown={(event) => { if (!busy) { start.current = placeOf(event).y; event.currentTarget.setPointerCapture(event.pointerId); } }}
        onPointerMove={(event) => { if (start.current !== null) springs.hold("pull", Math.min(1.1, Math.max(0, (placeOf(event).y - start.current) * 1.5))); }}
        onPointerUp={() => { if (start.current === null) return; if (springs.now.pull > 0.85) refresh(); else { start.current = null; springs.target.pull = 0; } }}
        onPointerCancel={() => { start.current = null; if (!busy) springs.target.pull = 0; }}
      />
      <Cluster justify="between" align="center" gap="sm">
        <Text tone="muted" aria-live="polite">{busy ? say("Refreshing…", "در حال تازه‌سازی…") : say("Up to date", "به‌روز است")}</Text>
        <Button size="sm" variant="soft" color="contrast" disabled={busy} onClick={refresh}>{say("Refresh", "تازه‌سازی")}</Button>
      </Cluster>
    </Demo>
  );
}

function LevelSlider() {
  const { say, number } = useSite();
  const id = useId();
  const springs = useSprings({ value: 0.6, slosh: 0 }, 120, 9);
  const [value, setValue] = useState(60);
  return (
    <Demo title={say("Fill a level", "پر کردن یک سطح")} note={say("level is the liquid. The slider holds the value, so keyboard and screen readers work.", "level خود مایع است. مقدار دست اسلایدر است، پس صفحه‌کلید و صفحه‌خوان کار می‌کنند.")}>
      <div className="shaders-level"><Shader fill shader={level} strength="vivid" params={() => { const { value, slosh } = springs.read(); return { value: Math.min(1, Math.max(0, value)), slosh, upright: 1 }; }} /></div>
      <Stack gap="xs">
        <Cluster justify="between" align="center" gap="sm"><Label id={id}>{say("Storage", "فضای ذخیره")}</Label><Text tone="muted" className="shaders-number">{number(value)}</Text></Cluster>
        <Slider aria-labelledby={id} value={[value]} min={0} max={100} onValueChange={([next]) => {
          if (next === undefined) return;
          springs.speed.slosh = Math.min(8, Math.max(-8, (next - value) * 1.2));
          springs.target.value = next / 100;
          setValue(next);
        }} />
      </Stack>
    </Demo>
  );
}

function VoiceLine() {
  const { say } = useSite();
  const springs = useSprings({ level: 0, pitch: 0.3, listen: 0 }, 90, 15);
  const [listening, setListening] = useState(false);
  return (
    <Demo title={say("Listen", "گوش دادن")} note={say("voice moves with a loudness. Here the loudness is made up; in an app it comes from the microphone.", "voice با بلندی صدا حرکت می‌کند. اینجا بلندی ساختگی است؛ در برنامه از میکروفون می‌آید.")}>
      <div className="shaders-voice">
        <Shader fill shader={voice} strength="vivid" motion={listening ? "auto" : "still"} params={() => {
          const time = performance.now() / 1000;
          if (listening) { springs.target.level = 0.45 + 0.35 * Math.sin(time * 2.1) * Math.sin(time * 3.7); springs.target.pitch = 0.4 + 0.3 * Math.sin(time * 1.3); }
          return springs.read();
        }} />
      </div>
      <Cluster justify="between" align="center" gap="sm">
        <Text tone="muted" aria-live="polite">{listening ? say("Listening…", "در حال شنیدن…") : say("Off", "خاموش")}</Text>
        <Button size="sm" variant="soft" color="contrast" onClick={() => { springs.target.listen = listening ? 0 : 1; springs.target.level = 0; setListening(!listening); }}>{listening ? say("Stop", "توقف") : say("Listen", "گوش بده")}</Button>
      </Cluster>
    </Demo>
  );
}

function RevealCard() {
  const { say } = useSite();
  const springs = useSprings({ progress: 0 }, 26, 11);
  const [open, setOpen] = useState(false);
  return (
    <Demo title={say("Open a page", "باز شدن صفحه")} note={say("reveal covers the old page from the place that was pressed. Show the new one when it is covered.", "reveal صفحهٔ قبلی را از جای لمس می‌پوشاند. وقتی پوشیده شد، صفحهٔ تازه را نشان دهید.")}>
      <div className="shaders-reveal">
        <Shader fill shader={reveal} strength="vivid" motion="still" params={() => ({ progress: Math.min(1, Math.max(0, springs.read().progress)), x: 0.5, y: 1 })} />
      </div>
      <Button size="sm" variant="soft" color="contrast" onClick={() => { springs.target.progress = open ? 0 : 1; setOpen(!open); }}>{open ? say("Go back", "برگشت") : say("Open", "باز کردن")}</Button>
    </Demo>
  );
}

const CODE = `// Touch, a mouse and scrolling work by themselves, in shaders that list them in \`input\`.
<Shader shader={ripple} strength="vivid" style={{ touchAction: "pan-y" }} />

// Behind a card: the card is the area that is touched.
<Card>
  <Shader fill shader={relief} strength="quiet" />
</Card>

// A control gives its own state. The function is called on every frame, without a render.
<Shader fill shader={swipe} strength="vivid" motion="still"
  params={() => ({ reach: drag.x / width, y: drag.y, speed: drag.speed, commit: drag.done })} />`;

function StretchEdge() {
  const { say } = useSite();
  const springs = useSprings({ pull: 0.3, at: 0.5 }, 210, 9);
  const start = useRef<number | null>(null);
  function letGo() { start.current = null; springs.target.pull = 0.3; springs.target.at = 0.5; }
  return (
    <Demo title={say("Stretch an edge", "کش آمدن لبه")} note={say("edge bulges where a list ends or a drawer begins. Drag from the start side and let go.", "edge جایی که فهرست تمام یا کشو شروع می‌شود برآمده می‌شود. از لبهٔ شروع بکشید و رها کنید.")}>
      <Shader
        shader={edge} strength="vivid" motion="still" className="shaders-edge"
        params={() => { const { pull, at } = springs.read(); return { side: 2, pull: Math.min(1, Math.max(0, pull)), at, thickness: 120 }; }}
        onPointerDown={(event) => { start.current = placeOf(event).x; springs.target.at = placeOf(event).y; event.currentTarget.setPointerCapture(event.pointerId); }}
        onPointerMove={(event) => { if (start.current === null) return; const place = placeOf(event); springs.target.pull = Math.min(1, Math.max(0, 0.3 + (place.x - start.current) * 1.4)); springs.target.at = Math.min(1, Math.max(0, place.y)); }}
        onPointerUp={letGo}
        onPointerCancel={letGo}
      />
    </Demo>
  );
}

/** Shaders that answer a finger, a scroll or a control, each in the use it was made for. */
export function ShaderInputDemos() {
  const { say } = useSite();
  const id = useId();
  const [name, setName] = useState(ripple.name);
  const shader = TOUCH.find((item) => item.name === name) ?? ripple;
  return (
    <>
      <Section
        title={say("Touch and drag", "لمس و کشیدن")}
        description={say("Press, drag and let go. A shader springs back to rest and then stops drawing.", "بزنید، بکشید و رها کنید. شیدر با فنر به حالت آرام برمی‌گردد و دیگر رسم نمی‌کند.")}
      >
        <Stack gap="md">
          <Shader key={shader.name} shader={shader} palette="brand" strength="vivid" motion="still" className="shaders-touch" />
          <Stack gap="xs">
            <Label id={id}>{say("Shader to touch", "شیدر برای لمس")}</Label>
            <SegmentedControl aria-labelledby={id} value={name} onValueChange={(next) => next && setName(next)}>
              {TOUCH.map((item) => <SegmentedControlItem key={item.name} value={item.name}><span dir="ltr">{item.name}</span></SegmentedControlItem>)}
            </SegmentedControl>
          </Stack>
        </Stack>
      </Section>

      <Section
        title={say("Scroll", "اسکرول")}
        description={say("Scroll past these. The place in the window moves the picture, and the speed stretches it.", "از کنارشان اسکرول کنید. جای کادر در پنجره تصویر را جلو می‌برد و سرعت آن را می‌کشد.")}
      >
        <Stack gap="lg">
          <div className="shaders-pair">
            {SCROLL.map(([item, palette]) => (
              <Stack key={item.name} gap="sm">
                <Shader shader={item} palette={palette} strength="vivid" motion="still" className="shaders-scroll" />
                <Text tone="muted"><span dir="ltr">{item.name}</span></Text>
              </Stack>
            ))}
          </div>
          <Stack gap="sm">
            <Shader shader={current} palette="tide" strength="vivid" motion="still" className="shaders-scroll" />
            <Text tone="muted"><span dir="ltr">current</span></Text>
          </Stack>
          <Stack gap="sm">
            <div className="shaders-melt"><Shader fill shader={melt} strength="vivid" motion="still" /></div>
            <Text tone="muted">{say("melt hangs from the section above and drips further as it passes.", "melt از بخش بالایی آویزان است و هرچه رد می‌شود بیشتر می‌چکد.")}</Text>
          </Stack>
        </Stack>
      </Section>

      <Section
        title={say("Driven by a control", "در دست یک کنترل")}
        description={say("These show the state of a gesture. The control keeps its own label, keyboard and button; the picture only follows it.", "این‌ها حالت یک ژست را نشان می‌دهند. برچسب، صفحه‌کلید و دکمه مال خود کنترل است و تصویر فقط دنبالش می‌رود.")}
      >
        <Stack gap="lg">
          <div className="shaders-controls"><SwipeRow /><PullToRefresh /><LevelSlider /><VoiceLine /><RevealCard /><StretchEdge /></div>
          <Stack gap="sm">
            <Heading level={3} size="4">{say("In code", "در کد")}</Heading>
            <div dir="ltr"><CodeBlock renderer="static" language="tsx" code={CODE} /></div>
          </Stack>
        </Stack>
      </Section>
    </>
  );
}
