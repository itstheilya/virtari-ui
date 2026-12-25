# Original documentation page

Source ID: `apps/docs/src/pages/ShadersPage.tsx`. This is source context, not a standalone app. Preserve required state/helpers; replace documentation wrappers with application layout.

```tsx
import "@virtari-packages/react-shaders/styles";
import "../styles/shaders-page.css";
import * as pack from "@virtari-packages/react-shaders";
import { SHADER_PALETTES, SHADER_STRENGTH, Shader, mesh, type ShaderDefinition, type ShaderPaletteName, type ShaderStrength } from "@virtari-packages/react-shaders";
import { Badge } from "@virtari-packages/react-badge";
import { Button } from "@virtari-packages/react-button";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CodeBlock } from "@virtari-packages/react-code";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@virtari-packages/react-collapsible";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@virtari-packages/react-empty-state";
import { IconArrowsShuffle, IconCheck, IconCode, IconFolder, IconInbox, IconLayoutDashboard, IconRestore, IconUsers, IconX } from "@virtari-packages/react-icons";
import { Label } from "@virtari-packages/react-label";
import { Cluster, Stack } from "@virtari-packages/react-layout";
import { Nav, NavIcon, NavItem, NavLabel, NavLink, NavList } from "@virtari-packages/react-nav";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { Sidebar, SidebarBody, SidebarFooter, SidebarHeader } from "@virtari-packages/react-sidebar";
import { Skeleton } from "@virtari-packages/react-skeleton";
import { Slider } from "@virtari-packages/react-slider";
import { Switch } from "@virtari-packages/react-switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@virtari-packages/react-table";
import { Heading, Text } from "@virtari-packages/react-text";
import { useId, useRef, useState, type ReactNode } from "react";
import { Section } from "../components";
import { ShaderInputDemos } from "./ShaderInputDemos";
import { PreviewPage } from "../components/Section";
import { useSite } from "../site/useSite";

type Copy = readonly [en: string, fa: string];
type Motion = "auto" | "hover" | "still";

/* Every shader the package exports. A new one appears here by itself. */
const SHADERS = Object.values(pack).filter((value): value is ShaderDefinition => typeof value === "object" && value !== null && "source" in value && "params" in value);
const BY_NAME = new Map(SHADERS.map((shader) => [shader.name, shader]));
/** A shader by name, or `mesh` until it is part of the pack. */
const find = (name: string) => BY_NAME.get(name) ?? mesh;
const aurora = find("aurora"), film = find("film"), liquid = find("liquid"), silk = find("silk"), smoke = find("smoke");

/* What each shader is and where it belongs. A shader without an entry is described by its kind. */
const ABOUT: Record<string, { what: Copy; where: Copy }> = {
  mesh: { what: ["Broad folds of color that slide through each other.", "چین‌های پهن رنگ که آرام از میان هم می‌گذرند."], where: ["The default background of a page or a section.", "پس‌زمینهٔ پیش‌فرض صفحه یا بخش."] },
  liquid: { what: ["Thick glossy liquid in large masses that merge and part.", "مایعی غلیظ و براق با توده‌های بزرگ که به هم می‌پیوندند و جدا می‌شوند."], where: ["A hero, an empty state or a large card.", "هیرو، حالت خالی یا کارت بزرگ."] },
  silk: { what: ["Slow folded satin with light travelling along the folds.", "ساتن چین‌خورده با نوری که آرام روی چین‌ها می‌لغزد."], where: ["A hero, a section band, behind a pricing card.", "هیرو، نوار بخش یا پشت کارت قیمت."] },
  aurora: { what: ["Curtains of light that rise from the bottom edge and fade towards the top.", "پرده‌های نور که از لبهٔ پایین بالا می‌آیند و رو به بالا محو می‌شوند."], where: ["The top or the foot of a page.", "بالا یا پایین صفحه."] },
  film: { what: ["A thin iridescent film with fine soft contours, like a soap bubble.", "لایه‌ای نازک و رنگین‌تاب با خط‌های نرم، مثل حباب صابون."], where: ["A feature card or a hero.", "کارت ویژگی یا هیرو."] },
  gel: { what: ["A few translucent gel forms that float over the surface, lit from inside.", "چند فرم ژله‌ای نیمه‌شفاف که روی سطح شناورند و از درون روشن‌اند."], where: ["A hero, an empty state or a large feature card.", "هیرو، حالت خالی یا کارت بزرگ ویژگی."] },
  fluted: { what: ["A soft moving gradient seen through vertical reeded glass.", "گرادیانی نرم و متحرک از پشت شیشهٔ نی‌دار عمودی."], where: ["A hero band, a media placeholder or the back of a feature card.", "نوار هیرو، جای خالی رسانه یا پشت کارت ویژگی."] },
  dots: { what: ["A grid of dots that swell in slow waves and rise under the pointer.", "شبکه‌ای از نقطه‌ها که با موج‌های آرام بزرگ می‌شوند و زیر نشانگر بالا می‌آیند."], where: ["A texture for a section, a card or an empty state.", "بافتی برای بخش، کارت یا حالت خالی."] },
  contour: { what: ["Thin topographic lines that flow slowly.", "خط‌های نازک تراز که آرام جریان دارند."], where: ["Behind a heading, a map or data section, or an empty state.", "پشت تیتر، بخش نقشه یا داده، یا حالت خالی."] },
  wake: { what: ["Liquid light around a divider that can be dragged.", "نوری سیال دور جداکننده‌ای که می‌شود آن را کشید."], where: ["A draggable divider. Drive x, pull and open from its spring.", "جداکنندهٔ کشیدنی. x و pull و open را از فنر آن بدهید."] },
  halo: { what: ["Soft light around the inside edge of a rounded box. The middle stays clear.", "نوری نرم دور لبهٔ داخلی یک جعبهٔ گرد. میانه خالی می‌ماند."], where: ["One highlighted card or a prompt field. Set radius to the radius of the box.", "یک کارت برجسته یا فیلد پرامپت. radius را برابر شعاع جعبه بگذارید."] },
  surge: { what: ["A broad band of color that crosses the page once and takes the new theme with it.", "نواری پهن از رنگ که یک بار از صفحه می‌گذرد و تم تازه را با خود می‌آورد."], where: ["Not a background. themeWave and playWave of react-wave draw it.", "پس‌زمینه نیست. themeWave و playWave در react-wave آن را می‌کشند."] },
  burst: { what: ["Light that leaves one place and takes the shape of the box.", "نوری که از یک نقطه راه می‌افتد و شکل خود جعبه را می‌گیرد."], where: ["Not a background. playWave of react-wave sends it from what was pressed.", "پس‌زمینه نیست. playWave در react-wave آن را از جای لمس می‌فرستد."] },
  smoke: { what: ["Calm billowing volume, lit softly from above. The quietest field.", "حجمی آرام و موج‌دار با نوری نرم از بالا. آرام‌ترین زمینه."], where: ["Behind text, on a long page or in a dialog.", "پشت متن، در صفحهٔ بلند یا دیالوگ."] },
  chrome: { what: ["Polished liquid metal that reflects a soft studio. It dents under the pointer.", "فلزی مایع و صیقلی که نور نرم استودیو را بازمی‌تاباند و زیر نشانگر گود می‌شود."], where: ["A hero or one feature card.", "هیرو یا یک کارت ویژگی."] },
  caustics: { what: ["The net of light on the floor of clear water. A press sends a ring through it.", "تور نور روی کف آب زلال. هر لمس حلقه‌ای در آن می‌فرستد."], where: ["A hero, a media area or an empty state.", "هیرو، جای رسانه یا حالت خالی."] },
  foam: { what: ["Soft bubbles packed together that make room for the pointer.", "حباب‌های نرم کنار هم که برای نشانگر جا باز می‌کنند."], where: ["A large feature card or an empty state.", "کارت بزرگ ویژگی یا حالت خالی."] },
  pins: { what: ["Rounded pillars that rise in a slow wave and under the pointer.", "ستون‌های گردی که با موجی آرام و زیر نشانگر بالا می‌آیند."], where: ["A hero or a feature card that invites touch.", "هیرو یا کارت ویژگی که به لمس دعوت می‌کند."] },
  filaments: { what: ["A glowing web of fluid threads, some sharp and some soft.", "شبکه‌ای درخشان از رشته‌های روان، بعضی تیز و بعضی محو."], where: ["A section about connections, data or AI.", "بخشی دربارهٔ ارتباط، داده یا هوش مصنوعی."] },
  nebula: { what: ["A deep cloud of light with fine points in it. In light themes it is mist.", "ابری عمیق از نور با نقطه‌های ریز. در پوستهٔ روشن مه است."], where: ["A hero or a sign-in page.", "هیرو یا صفحهٔ ورود."] },
  dust: { what: ["Large and small motes that float out of focus at several depths.", "ذره‌های کوچک و بزرگ و محو که در چند عمق شناورند."], where: ["Behind a heading, or over an image area.", "پشت تیتر یا روی جای تصویر."] },
  ripple: { what: ["Calm water. A press sends out rings and a drag leaves a bow wave.", "آبی آرام. لمس حلقه می‌فرستد و کشیدن موج به جا می‌گذارد."], where: ["A hero, a card or a stage that is touched.", "هیرو، کارت یا صحنه‌ای که لمس می‌شود."] },
  trail: { what: ["Glossy liquid that follows the finger and gathers into a drop. Empty until it is touched.", "مایعی براق که دنبال انگشت می‌آید و به قطره جمع می‌شود. تا لمس نشود خالی است."], where: ["A layer over a card, a canvas or a media area.", "لایه‌ای روی کارت، بوم یا جای رسانه."] },
  cloth: { what: ["Satin that dents under the finger and is pulled along by a drag.", "ساتنی که زیر انگشت گود می‌شود و با کشیدن همراهش می‌آید."], where: ["A large card, a sheet or a drawer that is pulled.", "کارت بزرگ، شیت یا کشویی که کشیده می‌شود."] },
  stir: { what: ["Marbled ink that a drag swirls. It settles again by itself.", "مرکب مرمری که با کشیدن هم می‌خورد و خودش آرام می‌شود."], where: ["A hero, a cover or a playful empty state.", "هیرو، کاور یا حالت خالی بازیگوش."] },
  filings: { what: ["Short rounded needles that turn towards the finger, as iron does to a magnet.", "سوزن‌های کوتاه و گرد که مثل براده به آهن‌ربا رو به انگشت می‌چرخند."], where: ["A texture for a section or a drop area.", "بافتی برای بخش یا جای رها کردن فایل."] },
  relief: { what: ["A soft embossed surface. The finger is the lamp.", "سطحی برجسته و نرم. انگشت همان چراغ است."], where: ["A hero, a feature card or a cover.", "هیرو، کارت ویژگی یا کاور."] },
  portal: { what: ["Rounded frames of light in depth. Scrolling moves you through them.", "قاب‌های گرد نور در عمق. اسکرول شما را از میانشان می‌برد."], where: ["A section about space, immersion or a launch.", "بخشی دربارهٔ فضا، غوطه‌وری یا رونمایی."] },
  strata: { what: ["Soft layers of dunes with haze between them. They part as you scroll.", "لایه‌های نرم تپه با مه میانشان. با اسکرول از هم فاصله می‌گیرند."], where: ["A hero, or the foot of a long page.", "هیرو یا پایین یک صفحهٔ بلند."] },
  current: { what: ["Fine strands that curl at rest and pull straight with the speed of the scroll.", "رشته‌های ریزی که در آرامش می‌پیچند و با سرعت اسکرول صاف می‌شوند."], where: ["A section that is scrolled past, over a plain surface.", "بخشی که از آن رد می‌شوند، روی سطح ساده."] },
  melt: { what: ["Thick liquid that hangs from the top edge and drips as you scroll.", "مایعی غلیظ که از لبهٔ بالا آویزان است و با اسکرول می‌چکد."], where: ["Between two sections. The upper one takes the third palette color.", "میان دو بخش. بخش بالا رنگ سوم پالت را می‌گیرد."] },
  pull: { what: ["A drop that stretches from the top edge, lets go and becomes a loader.", "قطره‌ای که از لبهٔ بالا کش می‌آید، جدا می‌شود و لودر می‌شود."], where: ["Pull to refresh. Drive pull and busy.", "کشیدن برای تازه‌سازی. pull و busy را بدهید."] },
  swipe: { what: ["The liquid front behind a row that is swiped aside.", "جبههٔ مایع پشت ردیفی که کنار کشیده می‌شود."], where: ["A list row with a swipe action. Drive reach, y, speed and commit.", "ردیف فهرست با کار کشیدنی. reach و y و speed و commit را بدهید."] },
  level: { what: ["Liquid that fills a track or a tank and sloshes with the change.", "مایعی که یک نوار یا مخزن را پر می‌کند و با تغییر موج می‌زند."], where: ["Beside a slider, a progress bar or a quota. Drive value and slosh.", "کنار اسلایدر، نوار پیشرفت یا سهمیه. value و slosh را بدهید."] },
  edge: { what: ["The liquid bulge at an edge when there is nothing more to scroll.", "برآمدگی مایع در لبه، وقتی چیزی برای اسکرول نمانده است."], where: ["The end of a list, or a sheet that starts to open. Drive pull and at.", "انتهای فهرست یا شیتی که باز می‌شود. pull و at را بدهید."] },
  reveal: { what: ["A lit liquid front that covers the box from the place that was pressed.", "جبهه‌ای مایع و روشن که از جای لمس کل جعبه را می‌پوشاند."], where: ["Opening a page or a section. Drive progress from 0 to 1.", "باز شدن صفحه یا بخش. progress را از ۰ تا ۱ ببرید."] },
  voice: { what: ["A thread of light that wakes, speaks and rests again.", "رشته‌ای از نور که بیدار می‌شود، حرف می‌زند و آرام می‌گیرد."], where: ["Listening, recording or an answer of an assistant. Drive level.", "شنیدن، ضبط یا پاسخ دستیار. level را بدهید."] },
};
const KIND: Record<ShaderDefinition["kind"], { name: Copy; what: Copy; where: Copy }> = {
  field: { name: ["Field", "زمینه"], what: ["Smooth color that fills the box.", "رنگ نرمی که کل جعبه را پر می‌کند."], where: ["A background for a chosen place.", "پس‌زمینهٔ یک جای مشخص."] },
  detail: { name: ["Detail", "جزئیات"], what: ["Fine lines or dots that leave the surface visible.", "خط‌ها یا نقطه‌های ریز که سطح را پیدا می‌گذارند."], where: ["A texture over a surface, without text on it.", "بافتی روی سطح، بدون متن روی آن."] },
};

/* Shaders that show the state of a control, in a state worth seeing. */
const TILE_PARAMS: Record<string, Record<string, number>> = { wake: { open: 0.8, pull: 0.5 }, level: { upright: 1 }, pull: { pull: 0.66 } };

/* The gallery leads with the brand, and shows other palettes in between. */
const GALLERY_PALETTES: readonly ShaderPaletteName[] = ["brand", "spark", "brand", "pearl", "ink", "brand", "spark", "dusk", "tide", "neutral"];
const STRENGTHS = Object.keys(SHADER_STRENGTH) as ShaderStrength[];
const MOTIONS: readonly Motion[] = ["auto", "hover", "still"];
const DEFAULTS = { palette: "brand" as ShaderPaletteName, strength: "soft" as ShaderStrength, motion: "auto" as Motion, scale: 1, seed: 0 };

const round = (value: number) => Math.round(value * 100) / 100;

/** The JSX that gives the playground's picture, with only the props that differ from the defaults. */
function codeFor(shader: ShaderDefinition, state: { palette: ShaderPaletteName; strength: ShaderStrength; motion: Motion; scale: number; seed: number; grain: number | null; values: Record<string, number> }) {
  const props = [`shader={${shader.name}}`];
  if (state.palette !== DEFAULTS.palette) props.push(`palette="${state.palette}"`);
  if (state.strength !== DEFAULTS.strength) props.push(`strength="${state.strength}"`);
  if (state.motion !== DEFAULTS.motion) props.push(`motion="${state.motion}"`);
  if (state.scale !== DEFAULTS.scale) props.push(`scale={${state.scale}}`);
  if (state.seed !== DEFAULTS.seed) props.push(`seed={${state.seed}}`);
  if (state.grain !== null && state.grain !== (shader.grain ?? 0)) props.push(`grain={${state.grain}}`);
  const changed = Object.entries(shader.params).filter(([key, param]) => state.values[key] !== undefined && state.values[key] !== param.default);
  if (changed.length) props.push(`params={{ ${changed.map(([key]) => `${key}: ${state.values[key]}`).join(", ")} }}`);
  const tag = props.join(" ").length > 72 ? `<Shader\n  ${props.join("\n  ")}\n>` : `<Shader ${props.join(" ")}>`;
  return `import { Shader, ${shader.name} } from "@virtari-packages/react-shaders";
import "@virtari-packages/react-shaders/styles";

${tag}
  {/* your content */}
</Shader>`;
}

function Field({ label, value, children }: { label: string; value?: ReactNode; children: (labelId: string) => ReactNode }) {
  const id = useId();
  return (
    <Stack gap="xs" className="shaders-field">
      <Cluster justify="between" align="center" gap="sm">
        <Label id={id}>{label}</Label>
        {value !== undefined && <Text size="2" tone="muted" className="shaders-number" dir="ltr">{value}</Text>}
      </Cluster>
      {children(id)}
    </Stack>
  );
}

function Range({ label, value, min, max, step = 0.01, onChange }: { label: string; value: number; min: number; max: number; step?: number; onChange: (value: number) => void }) {
  return (
    <Field label={label} value={round(value)}>
      {(labelId) => <Slider aria-labelledby={labelId} value={[value]} min={min} max={max} step={step} onValueChange={([next]) => next !== undefined && onChange(round(next))} />}
    </Field>
  );
}

function Choice<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: readonly T[]; onChange: (value: T) => void }) {
  return (
    <Field label={label}>
      {(labelId) => (
        <SegmentedControl aria-labelledby={labelId} value={value} onValueChange={(next) => next && onChange(next as T)}>
          {options.map((option) => <SegmentedControlItem key={option} value={option}><span dir="ltr">{option}</span></SegmentedControlItem>)}
        </SegmentedControl>
      )}
    </Field>
  );
}

function Picker({ label, value, options, onChange }: { label: string; value: string; options: readonly string[]; onChange: (value: string) => void }) {
  return (
    <Field label={label}>
      {(labelId) => (
        <Select value={value} onValueChange={onChange}>
          <SelectTrigger aria-labelledby={labelId}><SelectValue /></SelectTrigger>
          <SelectContent>{options.map((option) => <SelectItem key={option} value={option}>{option}</SelectItem>)}</SelectContent>
        </Select>
      )}
    </Field>
  );
}

/** One real place: what it is, the live composition, and its code on request. */
function Place({ title, note, code, padded = false, children }: { title: string; note: string; code: string; padded?: boolean; children: ReactNode }) {
  const { say } = useSite();
  const [open, setOpen] = useState(false);
  return (
    <Stack as="article" gap="sm" className="shaders-place">
      <Stack gap="xs">
        <Heading level={3} size="4">{title}</Heading>
        <Text as="p" tone="muted" leading="relaxed">{note}</Text>
      </Stack>
      <div className="shaders-frame" data-padded={padded || undefined}>{children}</div>
      <Collapsible open={open} onOpenChange={setOpen}>
        <CollapsibleTrigger asChild>
          <Button variant="ghost" color="contrast" size="sm" leftSection={<IconCode size={16} />}>{open ? say("Hide code", "پنهان کردن کد") : say("Show code", "نمایش کد")}</Button>
        </CollapsibleTrigger>
        <CollapsibleContent><div dir="ltr"><CodeBlock renderer="static" language="tsx" code={code} /></div></CollapsibleContent>
      </Collapsible>
    </Stack>
  );
}

const HERO_CODE = `<Shader shader={mesh} strength="quiet" fade="bottom" motion="still">
  <Stack gap="lg">
    <Badge>New</Badge>
    <Heading level={1} size="8">Plan the week in one calm place</Heading>
    <Text tone="muted">Tasks, notes and files side by side, for teams that would rather ship than sync.</Text>
    <Cluster gap="sm">
      <Button size="lg">Start free</Button>
      <Button size="lg" variant="outline" color="contrast">See how it works</Button>
    </Cluster>
  </Stack>
</Shader>`;

const CARD_CODE = `<Card>
  <CardHeader>
    {/* No text on the band, so it can be vivid. */}
    <div className="band">
      <Shader fill shader={film} palette="dusk" strength="vivid" motion="hover" />
    </div>
    <CardTitle>Autumn campaign</CardTitle>
    <CardDescription>12 files, edited two hours ago</CardDescription>
  </CardHeader>
  <CardFooter>
    <Button variant="soft">Open</Button>
  </CardFooter>
</Card>

.band { aspect-ratio: 5 / 2; border-radius: var(--vds-radius-control); }`;

const EMPTY_CODE = `<Shader shader={smoke} palette="neutral" strength="quiet" fade="edges" motion="still">
  <EmptyState>
    <EmptyStateIcon><IconInbox /></EmptyStateIcon>
    <EmptyStateTitle>Nothing to review</EmptyStateTitle>
    <EmptyStateDescription>New requests show up here as soon as someone asks for your eyes.</EmptyStateDescription>
    <EmptyStateActions>
      <Button>Invite a teammate</Button>
    </EmptyStateActions>
  </EmptyState>
</Shader>`;

const SIDEBAR_CODE = `<Sidebar aria-label="Workspace">
  <SidebarHeader>Northwind</SidebarHeader>
  <SidebarBody>
    <Nav aria-label="Workspace">{/* links */}</Nav>
  </SidebarBody>
  <SidebarFooter>
    <Card size="sm">
      {/* fill: behind the card's own content. Below quiet, for the muted line. */}
      <Shader fill shader={liquid} strength="quiet" motion="still" />
      <CardHeader>
        <CardTitle>Go further with Pro</CardTitle>
        <CardDescription>Unlimited projects and guests.</CardDescription>
      </CardHeader>
      <CardFooter>
        <Button size="sm" fullWidth>Upgrade</Button>
      </CardFooter>
    </Card>
  </SidebarFooter>
</Sidebar>`;

const PLAN_CODE = `/* The border marks the card. The shader only adds warmth, and fades out before the list. */
<Card className="plan-highlighted">
  <Shader fill shader={silk} strength="quiet" fade="bottom" motion="still" />
  <CardHeader>
    <Cluster justify="between">
      <CardTitle>Team</CardTitle>
      <Badge>Most popular</Badge>
    </Cluster>
    <CardDescription>For teams that plan together.</CardDescription>
  </CardHeader>
  <CardContent>{/* price and features */}</CardContent>
  <CardFooter>
    <Button fullWidth>Choose Team</Button>
  </CardFooter>
</Card>

.plan-highlighted { border-color: var(--vds-color-border-primary-strong); }`;

export function ShadersPage() {
  const { say, pick, number } = useSite();
  const [name, setName] = useState(mesh.name);
  const [palette, setPalette] = useState(DEFAULTS.palette);
  const [strength, setStrength] = useState(DEFAULTS.strength);
  const [motion, setMotion] = useState(DEFAULTS.motion);
  const [scale, setScale] = useState(DEFAULTS.scale);
  const [seed, setSeed] = useState(DEFAULTS.seed);
  const [grain, setGrain] = useState<number | null>(null);
  const [values, setValues] = useState<Record<string, number>>({});
  const [sample, setSample] = useState(true);
  /* One moving shader in view at a time: the playground holds still while a tile moves under the pointer. */
  const [hoverMoving, setHoverMoving] = useState(false);
  const playground = useRef<HTMLDivElement>(null);
  const sampleId = useId();

  const shader = find(name);
  const about = (item: ShaderDefinition) => ABOUT[item.name] ?? KIND[item.kind];
  const state = { palette, strength, motion, scale, seed, grain, values };
  const changed = name !== mesh.name || palette !== DEFAULTS.palette || strength !== DEFAULTS.strength || motion !== DEFAULTS.motion || scale !== DEFAULTS.scale || seed !== DEFAULTS.seed || grain !== null || Object.keys(values).length > 0;

  function choose(next: string) {
    setName(next);
    setValues({});
    setGrain(null);
  }
  function reset() {
    choose(mesh.name);
    setPalette(DEFAULTS.palette);
    setStrength(DEFAULTS.strength);
    setMotion(DEFAULTS.motion);
    setScale(DEFAULTS.scale);
    setSeed(DEFAULTS.seed);
  }
  function open(next: string, tilePalette: ShaderPaletteName) {
    choose(next);
    setPalette(tilePalette);
    setHoverMoving(false);
    playground.current?.scrollIntoView({ block: "start", behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  return (
    /* The page draws its own frames. */
    <PreviewPage.Provider value={null}>
      <Section
        title={say("All shaders", "همهٔ شیدرها")}
        description={say(
          "Each tile rests on its best frame and moves only under the pointer. trail stays empty until then. Open one to change it.",
          "هر کاشی روی بهترین فریمش می‌ماند و فقط زیر نشانگر حرکت می‌کند. trail تا آن وقت خالی است. یکی را باز کنید تا تغییرش دهید.",
        )}
      >
        <div className="shaders-gallery">
          {SHADERS.map((item, index) => {
            const tilePalette = GALLERY_PALETTES[index % GALLERY_PALETTES.length]!;
            return (
              <Card key={item.name} className="shaders-tile" onPointerEnter={(event) => event.pointerType !== "touch" && setHoverMoving(true)} onPointerLeave={() => setHoverMoving(false)}>
                <CardHeader>
                  <div className="shaders-tile-art">
                    <Shader fill shader={item} palette={tilePalette} strength="vivid" motion="hover" params={TILE_PARAMS[item.name]} />
                  </div>
                  <Cluster justify="between" align="center" gap="sm">
                    <CardTitle><span dir="ltr">{item.name}</span></CardTitle>
                    <Badge color="neutral" size="sm">{pick(KIND[item.kind].name)}</Badge>
                  </Cluster>
                  <CardDescription>{pick(about(item).what)}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button variant="soft" color="contrast" size="sm" aria-label={say(`Open ${item.name} in the playground`, `باز کردن ${item.name} در زمین بازی`)} onClick={() => open(item.name, tilePalette)}>
                    {say("Open in playground", "باز کردن در زمین بازی")}
                  </Button>
                </CardFooter>
              </Card>
            );
          })}
        </div>
      </Section>

      <div ref={playground} className="shaders-anchor">
        <Section
          title={say("Playground", "زمین بازی")}
          description={say(
            "Change one shader and copy the result. The numbers under the common controls belong to the chosen shader.",
            "یک شیدر را تغییر دهید و نتیجه را کپی کنید. عددهای زیر کنترل‌های مشترک مخصوص همان شیدر است.",
          )}
        >
          <Stack gap="md">
            <Shader
              shader={shader} palette={palette} strength={strength} motion={hoverMoving ? "still" : motion} scale={scale} seed={seed} grain={grain ?? undefined} params={values}
              className="shaders-stage" data-text={sample || undefined}
            >
              {sample && (
                <Stack gap="sm" className="shaders-stage-text">
                  <Heading level={3} size="7">{say("Quiet enough to read on", "آن‌قدر آرام که بشود رویش خواند")}</Heading>
                  <Text as="p" size="3" tone="muted" leading="relaxed">
                    {say("This line is muted text. If it is hard to read, the shader is too strong for text.", "این خط متن کم‌رنگ است. اگر خواندنش سخت است، شیدر برای متن زیادی قوی است.")}
                  </Text>
                </Stack>
              )}
            </Shader>
            <Cluster justify="between" align="center" gap="md">
              <p className="shaders-verdict">
                {strength === "quiet" ? <IconCheck size={16} aria-hidden="true" /> : <IconX size={16} aria-hidden="true" />}
                <Text as="span" size="2" tone="muted">
                  {strength === "quiet"
                    ? say("quiet keeps body and muted text above 4.5:1 on every named palette.", "quiet متن اصلی و کم‌رنگ را روی همهٔ پالت‌های آماده بالای ۴٫۵ به ۱ نگه می‌دارد.")
                    : say(`${strength} is for places without text on it. Put text on a card, or use quiet.`, `${strength} برای جاهایی است که متنی رویش نیست. متن را روی کارت بگذارید یا از quiet استفاده کنید.`)}
                </Text>
              </p>
              <Cluster gap="sm" align="center">
                <Switch id={sampleId} size="sm" checked={sample} onCheckedChange={setSample} />
                <Label htmlFor={sampleId}>{say("Sample text", "متن نمونه")}</Label>
              </Cluster>
            </Cluster>

            <Card variant="outline">
              <CardContent>
                <div className="shaders-controls">
                  <Picker label={say("Shader", "شیدر")} value={shader.name} options={SHADERS.map((item) => item.name)} onChange={choose} />
                  <Picker label={say("Palette", "پالت")} value={palette} options={SHADER_PALETTES} onChange={(next) => setPalette(next as ShaderPaletteName)} />
                  <Choice label={say("Strength", "شدت")} value={strength} options={STRENGTHS} onChange={setStrength} />
                  <Choice label={say("Motion", "حرکت")} value={motion} options={MOTIONS} onChange={setMotion} />
                  <Range label={say("Scale", "مقیاس")} value={scale} min={0.5} max={2} step={0.05} onChange={setScale} />
                  <Range label={say("Grain", "دانه")} value={grain ?? shader.grain ?? 0} min={0} max={1} onChange={setGrain} />
                  {Object.entries(shader.params).map(([key, param]) => (
                    <Range key={`${shader.name}-${key}`} label={key} value={values[key] ?? param.default} min={param.min} max={param.max} step={(param.max - param.min) / 100} onChange={(next) => setValues((current) => ({ ...current, [key]: next }))} />
                  ))}
                </div>
              </CardContent>
              <CardFooter>
                <Cluster gap="sm" align="center">
                  <Button variant="soft" color="contrast" leftSection={<IconArrowsShuffle size={16} />} onClick={() => setSeed((current) => (current + 1) % 100)}>
                    {say("Another arrangement", "چینش دیگر")}
                  </Button>
                  <Button variant="ghost" color="contrast" leftSection={<IconRestore size={16} />} disabled={!changed} onClick={reset}>{say("Reset", "بازنشانی")}</Button>
                  <Text size="2" tone="muted">{say("Seed", "بذر")} <span className="shaders-number" dir="ltr">{number(seed)}</span></Text>
                </Cluster>
              </CardFooter>
            </Card>

            <div dir="ltr"><CodeBlock renderer="static" language="tsx" code={codeFor(shader, state)} /></div>
          </Stack>
        </Section>
      </div>

      <ShaderInputDemos />

      <Section
        title={say("In real places", "در جاهای واقعی")}
        description={say(
          "A shader marks one place on a screen. These five hold still, and each uses the strength its content allows.",
          "شیدر یک جا از صفحه را برجسته می‌کند. این پنج نمونه ثابت‌اند و هر کدام شدتی دارد که محتوایش اجازه می‌دهد.",
        )}
      >
        <Stack gap="xl">
          <Place title={say("Hero", "هیرو")} code={HERO_CODE} note={say("mesh on quiet, because a paragraph sits on it. The lower edge melts into the page.", "mesh با شدت quiet، چون یک پاراگراف رویش نشسته است. لبهٔ پایین در صفحه محو می‌شود.")}>
            <Shader shader={mesh} strength="quiet" fade="bottom" motion="still" className="shaders-hero">
              <Stack gap="lg" className="shaders-hero-text">
                <Cluster><Badge>{say("New", "تازه")}</Badge></Cluster>
                <Stack gap="sm">
                  <Heading level={4} size="8">{say("Plan the week in one calm place", "هفته را در یک جای آرام برنامه‌ریزی کنید")}</Heading>
                  <Text as="p" size="4" tone="muted" leading="relaxed">{say("Tasks, notes and files side by side, for teams that would rather ship than sync.", "کارها، یادداشت‌ها و فایل‌ها کنار هم، برای تیم‌هایی که ساختن را به جلسه ترجیح می‌دهند.")}</Text>
                </Stack>
                <Cluster gap="sm">
                  <Button size="lg">{say("Start free", "رایگان شروع کنید")}</Button>
                  <Button size="lg" variant="outline" color="contrast">{say("See how it works", "ببینید چطور کار می‌کند")}</Button>
                </Cluster>
              </Stack>
            </Shader>
          </Place>

          <div className="shaders-pair">
            <Place padded title={say("Card header", "سربرگ کارت")} code={CARD_CODE} note={say("No text on the band, so it can be vivid. It moves under the pointer.", "روی نوار متنی نیست، پس می‌تواند vivid باشد. زیر نشانگر حرکت می‌کند.")}>
              <Card className="shaders-media-card" onPointerEnter={(event) => event.pointerType !== "touch" && setHoverMoving(true)} onPointerLeave={() => setHoverMoving(false)}>
                <CardHeader>
                  <div className="shaders-band">
                    <Shader fill shader={film} palette="dusk" strength="vivid" motion="hover" />
                  </div>
                  <CardTitle>{say("Autumn campaign", "کمپین پاییز")}</CardTitle>
                  <CardDescription>{say("12 files, edited two hours ago", "۱۲ فایل، ویرایش در دو ساعت پیش")}</CardDescription>
                </CardHeader>
                <CardFooter>
                  <Button variant="soft">{say("Open", "باز کردن")}</Button>
                </CardFooter>
              </Card>
            </Place>

            <Place padded title={say("Highlighted card", "کارت برجسته")} code={PLAN_CODE} note={say("The border marks the card. The shader adds warmth on quiet and fades out before the list.", "حاشیه کارت را مشخص می‌کند. شیدر با quiet فقط گرما می‌دهد و پیش از فهرست محو می‌شود.")}>
              <Card className="shaders-plan">
                <Shader fill shader={silk} strength="quiet" fade="bottom" motion="still" />
                <CardHeader>
                  <Cluster justify="between" align="center" gap="sm">
                    <CardTitle>{say("Team", "تیمی")}</CardTitle>
                    <Badge>{say("Most popular", "پرطرفدارترین")}</Badge>
                  </Cluster>
                  <CardDescription>{say("For teams that plan together.", "برای تیم‌هایی که با هم برنامه می‌ریزند.")}</CardDescription>
                </CardHeader>
                <CardContent>
                  <Stack gap="md">
                    <Cluster align="baseline" gap="xs">
                      <Text size="8" weight="semibold">{say("$12", "۱۲ دلار")}</Text>
                      <Text tone="muted">{say("per person, monthly", "هر نفر در ماه")}</Text>
                    </Cluster>
                    <ul className="shaders-list">
                      {[say("Unlimited projects", "پروژهٔ نامحدود"), say("Guests and shared views", "مهمان و نمای مشترک"), say("Priority support", "پشتیبانی با اولویت")].map((feature) => (
                        <li key={feature}><IconCheck size={16} aria-hidden="true" /><Text>{feature}</Text></li>
                      ))}
                    </ul>
                  </Stack>
                </CardContent>
                <CardFooter>
                  <Button fullWidth>{say("Choose Team", "انتخاب تیمی")}</Button>
                </CardFooter>
              </Card>
            </Place>
          </div>

          <Place title={say("Empty state", "حالت خالی")} code={EMPTY_CODE} note={say("smoke is the quietest field. All four edges melt away, so the panel needs no frame.", "smoke آرام‌ترین زمینه است. هر چهار لبه محو می‌شود، پس پنل قاب نمی‌خواهد.")}>
            <Shader shader={smoke} palette="neutral" strength="quiet" fade="edges" motion="still" className="shaders-empty">
              <EmptyState>
                <EmptyStateIcon><IconInbox /></EmptyStateIcon>
                <EmptyStateTitle>{say("Nothing to review", "چیزی برای بازبینی نیست")}</EmptyStateTitle>
                <EmptyStateDescription>{say("New requests show up here as soon as someone asks for your eyes.", "درخواست‌های تازه همین‌جا پیدا می‌شوند، همین که کسی نظر شما را بخواهد.")}</EmptyStateDescription>
                <EmptyStateActions>
                  <Button>{say("Invite a teammate", "دعوت از هم‌تیمی")}</Button>
                </EmptyStateActions>
              </EmptyState>
            </Shader>
          </Place>

          <Place title={say("Sidebar panel", "پنل نوار کناری")} code={SIDEBAR_CODE} note={say("One small panel at the foot of the navigation. quiet keeps the muted line readable.", "یک پنل کوچک در پایین ناوبری. quiet خط کم‌رنگ را خوانا نگه می‌دارد.")}>
            <div className="shaders-shell">
              <Sidebar blockSize="100%" collapsible={false} aria-label={say("Workspace", "فضای کار")}>
                <SidebarHeader><Text weight="semibold">{say("Northwind", "نورث‌ویند")}</Text></SidebarHeader>
                <SidebarBody>
                  <Nav aria-label={say("Workspace", "فضای کار")} currentPath="#overview" size="sm">
                    <NavList>
                      {([["overview", IconLayoutDashboard, say("Overview", "نمای کلی")], ["projects", IconFolder, say("Projects", "پروژه‌ها")], ["people", IconUsers, say("People", "افراد")]] as const).map(([path, Glyph, label]) => (
                        <NavItem key={path}>
                          <NavLink href={`#${path}`} onClick={(event) => event.preventDefault()}>
                            <NavIcon><Glyph /></NavIcon>
                            <NavLabel>{label}</NavLabel>
                          </NavLink>
                        </NavItem>
                      ))}
                    </NavList>
                  </Nav>
                </SidebarBody>
                <SidebarFooter>
                  <Card size="sm" className="shaders-upsell">
                    <Shader fill shader={liquid} strength="quiet" motion="still" />
                    <CardHeader>
                      <CardTitle>{say("Go further with Pro", "با Pro جلوتر بروید")}</CardTitle>
                      <CardDescription>{say("Unlimited projects and guests.", "پروژه و مهمان نامحدود.")}</CardDescription>
                    </CardHeader>
                    <CardFooter>
                      <Button size="sm" fullWidth>{say("Upgrade", "ارتقا")}</Button>
                    </CardFooter>
                  </Card>
                </SidebarFooter>
              </Sidebar>
              <Stack gap="md" className="shaders-shell-main" aria-hidden="true">
                <Skeleton width="40%" height="var(--vds-size-xs)" />
                <Skeleton width="100%" height="var(--vds-size-3xl)" />
                <Skeleton width="100%" height="var(--vds-size-3xl)" />
                <Skeleton width="70%" height="var(--vds-size-3xl)" />
              </Stack>
            </div>
          </Place>
        </Stack>
      </Section>

      <Section
        title={say("Rules of use", "قاعده‌های استفاده")}
        description={say("The pack is for chosen places. These rules keep it light and keep text readable.", "این بسته برای جاهای انتخاب‌شده است. این قاعده‌ها آن را سبک و متن را خوانا نگه می‌دارد.")}
      >
        <div className="shaders-rules">
          {[
            {
              title: say("One mover in view", "یک متحرک در دید"),
              body: say("Let one shader move per screen. Give the others motion=\"still\" or motion=\"hover\". This page does the same.", "در هر صفحه فقط یک شیدر حرکت کند. به بقیه motion=\"still\" یا motion=\"hover\" بدهید. همین صفحه هم چنین است."),
            },
            {
              title: say("quiet under text", "quiet زیر متن"),
              body: say("Body and muted text stay above 4.5:1 on quiet, in every shader and named palette. soft and vivid are for places without text on them.", "متن اصلی و متن کم‌رنگ روی quiet در همهٔ شیدرها و پالت‌های آماده بالای ۴٫۵ به ۱ می‌مانند. soft و vivid برای جاهایی است که متنی رویشان نیست."),
            },
            {
              title: say("Not behind work", "نه پشت کار"),
              body: say("No shader behind a table, a form, a chart or a long text, and none on a control, except the ones made to show its state. It is for a hero, a header, an empty state or one marked card.", "پشت جدول، فرم، نمودار یا متن بلند شیدر نگذارید، روی کنترل هم نه، مگر آن‌ها که برای نشان دادن حالتش ساخته شده‌اند. جای آن هیرو، سربرگ، حالت خالی یا یک کارت برجسته است."),
            },
            {
              title: say("It gives way", "کنار می‌کشد"),
              body: say("Off screen it stops. With reduced motion, or without a graphics chip, it draws one frame. Without WebGL a plain gradient in the same colors stays.", "بیرون از دید می‌ایستد. با کاهش حرکت یا بدون تراشهٔ گرافیکی فقط یک فریم می‌کشد. بدون WebGL یک گرادیان ساده با همان رنگ‌ها می‌ماند."),
            },
          ].map((rule) => (
            <Card key={rule.title} variant="soft" size="sm">
              <CardHeader>
                <CardTitle>{rule.title}</CardTitle>
                <CardDescription>{rule.body}</CardDescription>
              </CardHeader>
            </Card>
          ))}
        </div>
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>{say("Shader", "شیدر")}</TableHead>
              <TableHead>{say("Kind", "نوع")}</TableHead>
              <TableHead>{say("Made for", "ساخته‌شده برای")}</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {SHADERS.map((item) => (
              <TableRow key={item.name}>
                <TableCell><span className="shaders-number" dir="ltr">{item.name}</span></TableCell>
                <TableCell>{pick(KIND[item.kind].name)}</TableCell>
                <TableCell className="shaders-wrap">{pick(about(item).where)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Section>

      <Section title={say("Usage", "استفاده")} description={say("Import the shaders you use by name, so the others stay out of the bundle. Import the styles once.", "شیدرهایی را که لازم دارید با نام وارد کنید تا بقیه وارد باندل نشوند. استایل‌ها را یک بار وارد کنید.")}>
        <Stack gap="md">
        <Text as="p" tone="muted" leading="relaxed">{say("As source, install the component and only the shaders you draw. Each is one file of 1 to 5 KB.", "به‌صورت سورس، خود کامپوننت و فقط شیدرهایی را که می‌خواهید نصب کنید. هر کدام یک فایل ۱ تا ۵ کیلوبایتی است.")}</Text>
        <div dir="ltr"><CodeBlock renderer="static" language="shell" code={`virtari add shaders                      # the component, with mesh
virtari add shader-ripple shader-swipe   # single shaders
virtari add shaders-touch                # a group: touch, scroll, controls or backgrounds`} /></div>
        <div dir="ltr">
          <CodeBlock
            renderer="static"
            language="tsx"
            code={`import { Shader, mesh } from "@virtari-packages/react-shaders";
import "@virtari-packages/react-shaders/styles";

// Around content: the shader is the background of its children.
<Shader shader={mesh} strength="quiet" fade="bottom">
  <Heading level={1}>Plan the week in one calm place</Heading>
</Shader>

// Behind the content of a positioned parent, such as a Card.
<Card>
  <Shader fill shader={mesh} palette="dusk" strength="quiet" motion="still" />
  <CardHeader>…</CardHeader>
</Card>

// Your own colors as tokens, from faint to strong, and the shader's own numbers.
<Shader
  shader={mesh}
  palette={["var(--vds-color-warning-bg)", "var(--vds-color-warning-solid)", "var(--vds-color-danger-solid)"]}
  params={{ warp: 0.8 }}
/>`}
          />
        </div>
        </Stack>
      </Section>
    </PreviewPage.Provider>
  );
}

```
