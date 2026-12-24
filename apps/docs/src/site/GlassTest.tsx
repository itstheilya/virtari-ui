import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent, type PointerEvent } from "react";
import { Badge } from "@virtari-packages/react-badge";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Slider } from "@virtari-packages/react-slider";
import { Label } from "@virtari-packages/react-label";
import { Switch } from "@virtari-packages/react-switch";
import { useBrand } from "./brand";
import { MESHES, meshSources, type MeshName } from "./Mesh";
import { useSite } from "./useSite";

const RULE = 28;
/* The picture is drawn wider and taller than its frame, so there is room to move it. */
const SCALE = 1.5;
const MAP = 48;

type Pixels = { data: Uint8ClampedArray; height: number };
type Rgb = [number, number, number];

const channel = (value: number) => (value <= .04045 ? value / 12.92 : ((value + .055) / 1.055) ** 2.4);
const luminance = ([r, g, b]: Rgb) => .2126 * channel(r) + .7152 * channel(g) + .0722 * channel(b);
const clamp = (value: number, low: number, high: number) => Math.min(high, Math.max(low, value));

/** The same steps the browser takes for glass: saturate, flatten, then lay the gray on top. */
function throughGlass(pixel: Rgb, surface: Rgb, share: number, calm: boolean, dark: boolean): Rgb {
  const gray = .213 * pixel[0] + .715 * pixel[1] + .072 * pixel[2];
  return pixel.map((value, index) => {
    const saturated = clamp(gray + (value - gray) * 1.6, 0, 1);
    const toned = !calm ? saturated : clamp((saturated * .35 + .325) * (dark ? .3 : 1.4), 0, 1);
    return surface[index] * (1 - share) + toned * share;
  }) as Rgb;
}

const PAPER: Record<"light" | "dark", { surface: Rgb; text: Rgb }> = {
  light: { surface: [.984, .988, .996], text: [.075, .082, .106] },
  dark: { surface: [.094, .098, .118], text: [.918, .925, .945] },
};

/** Move the picture, change how much of it the glass lets through, and watch the contrast. */
export function GlassTest({ dark }: { dark: boolean }) {
  const { say, pick, number } = useSite();
  const brand = useBrand();
  const frame = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  const card = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; y: number } | null>(null);
  const offset = useRef({ x: 0, y: 0 });
  const [mesh, setMesh] = useState<MeshName>("molten");
  const [share, setShare] = useState(RULE);
  const [calm, setCalm] = useState(true);
  const [pixels, setPixels] = useState<Pixels | null>(null);
  const [contrast, setContrast] = useState<number | null>(null);

  /* Averaging the picture down to 48 pixels across stands in for the 20px blur. */
  function readPicture() {
    const image = picture.current;
    if (!image?.naturalWidth) return;
    const height = Math.round(MAP * image.naturalHeight / image.naturalWidth);
    const canvas = document.createElement("canvas");
    canvas.width = MAP; canvas.height = height;
    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) return;
    context.imageSmoothingQuality = "high";
    context.drawImage(image, 0, 0, MAP, height);
    setPixels({ data: context.getImageData(0, 0, MAP, height).data, height });
  }

  function measure() {
    if (!pixels || !picture.current || !card.current) return;
    const image = picture.current.getBoundingClientRect();
    const box = card.current.getBoundingClientRect();
    /* object-fit: cover crops the longer side equally at both ends. */
    const zoom = Math.max(image.width / MAP, image.height / pixels.height);
    const toMap = (point: number, start: number, size: number, cells: number) => clamp((point - start - (size - cells * zoom) / 2) / zoom, 0, cells - 1);
    const left = toMap(box.left, image.left, image.width, MAP), right = toMap(box.right, image.left, image.width, MAP);
    const top = toMap(box.top, image.top, image.height, pixels.height), bottom = toMap(box.bottom, image.top, image.height, pixels.height);
    const paper = PAPER[dark ? "dark" : "light"];
    const text = luminance(paper.text);
    let lowest = 21;
    for (let y = Math.floor(top); y <= bottom; y++) for (let x = Math.floor(left); x <= right; x++) {
      const at = (y * MAP + x) * 4;
      const under = luminance(throughGlass([pixels.data[at] / 255, pixels.data[at + 1] / 255, pixels.data[at + 2] / 255], paper.surface, share / 100, calm, dark));
      lowest = Math.min(lowest, (Math.max(under, text) + .05) / (Math.min(under, text) + .05));
    }
    setContrast(Math.round(lowest * 10) / 10);
  }

  useEffect(measure, [pixels, share, calm, dark]);

  function move(x: number, y: number) {
    const box = frame.current!.getBoundingClientRect();
    const reach = (SCALE - 1) / 2;
    offset.current = { x: clamp(x, -box.width * reach, box.width * reach), y: clamp(y, -box.height * reach, box.height * reach) };
    picture.current!.style.translate = `${offset.current.x}px ${offset.current.y}px`;
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0 || (event.target as Element).closest(".glass-panel")) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX - offset.current.x, y: event.clientY - offset.current.y };
  }

  function onKeyDown(event: KeyboardEvent) {
    const step = { ArrowLeft: [-40, 0], ArrowRight: [40, 0], ArrowUp: [0, -40], ArrowDown: [0, 40] }[event.key];
    if (!step || event.target !== event.currentTarget) return;
    event.preventDefault();
    move(offset.current.x + step[0], offset.current.y + step[1]);
    measure();
  }

  const passes = contrast === null || contrast >= 4.5;
  return (
    <section className="glass-test" aria-labelledby="glass-title">
      <div className="site-wrap glass-head">
        <h2 id="glass-title">{say("Push the light around. The text stays readable.", "نور را جابه‌جا کنید. متن خوانا می‌ماند.")}</h2>
        <p>{say(`Virtari glass has two rules: let only ${RULE}% of the background through, and calm its contrast first. Drag the picture, then break the rules and watch the number.`, `شیشهٔ ویرتاری دو قاعده دارد: فقط ${number(RULE)}٪ از زمینه عبور کند و پیش از آن کنتراستش آرام شود. تصویر را بکشید، بعد قاعده‌ها را بشکنید و عدد را ببینید.`)}</p>
      </div>
      <div ref={frame} className="glass-frame" role="group" tabIndex={0} data-theme={dark ? "dark" : "light"} data-surface-style="glass" style={brand[dark ? "dark" : "light"]}
        aria-label={say("Movable picture. Use the arrow keys to move it.", "تصویر متحرک. با کلیدهای جهت جابه‌جا کنید.")}
        onPointerDown={onPointerDown} onKeyDown={onKeyDown}
        onPointerMove={event => { if (drag.current) move(event.clientX - drag.current.x, event.clientY - drag.current.y); }}
        onPointerUp={() => { if (drag.current) { drag.current = null; measure(); } }}
        onLostPointerCapture={() => { drag.current = null; }}>
        <img ref={picture} src={MESHES[mesh].small} srcSet={meshSources(mesh)} sizes="150vw" alt="" draggable={false} decoding="async" loading="lazy" onLoad={readPicture} />
        <div ref={card} className="glass-card" style={{ "--vds-surface-bg": `color-mix(in oklch, var(--vds-color-neutral-${dark ? 2 : 1}) ${100 - share}%, transparent)`, "--vds-surface-backdrop": calm ? undefined : "blur(20px) saturate(1.6)" } as CSSProperties}>
          <Card>
            <CardHeader><CardTitle>{say("Night train to Lisbon", "قطار شبانه به لیسبون")}</CardTitle><CardDescription>{say("Platform 4, leaves at 21:40", "سکوی ۴، حرکت ۲۱:۴۰")}</CardDescription></CardHeader>
            <CardContent><p>{say("Your sleeper is booked. Bring a book, a jumper and something for breakfast.", "کوپهٔ خواب شما رزرو شد. یک کتاب، یک ژاکت و چیزی برای صبحانه همراه داشته باشید.")}</p></CardContent>
          </Card>
        </div>
        <Card className="glass-panel" data-surface-style="tonal">
          <CardContent>
            <div className="glass-reading"><output>{contrast === null ? "…" : `${number(contrast)}:${number(1)}`}</output>
              <Badge color={passes ? "success" : "danger"}>{passes ? say("Readable", "خوانا") : say("Too low", "خیلی کم")}</Badge></div>
            <p>{say("Lowest text contrast on the card, estimated from the picture. Text needs 4.5:1.", "کمترین کنتراست متن روی کارت، برآوردشده از تصویر. متن دست‌کم به ۴٫۵:۱ نیاز دارد.")}</p>
            <div className="glass-share"><span>{say("Background let through", "سهم عبور زمینه")}</span><strong>{number(share)}%</strong></div>
            <Slider aria-label={say("Background let through", "سهم عبور زمینه")} min={0} max={100} value={[share]} onValueChange={([value]) => setShare(value)} />
            <div className="glass-share"><Label htmlFor="glass-calm">{say("Calm the picture behind", "آرام کردن تصویر پشت")}</Label><Switch id="glass-calm" checked={calm} onCheckedChange={setCalm} /></div>
            <SegmentedControl fullWidth size="sm" value={mesh} onValueChange={value => setMesh(value as MeshName)} aria-label={say("Picture", "تصویر")}>
              {(Object.keys(MESHES) as MeshName[]).map(id => <SegmentedControlItem key={id} value={id}>{pick(MESHES[id].name)}</SegmentedControlItem>)}
            </SegmentedControl>
          </CardContent>
        </Card>
      </div>
    </section>
  );
}
