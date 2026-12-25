import { lazy, Suspense, useRef, useState, type ReactNode } from "react";
import { parseDate } from "@internationalized/date";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@virtari-packages/react-accordion";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@virtari-packages/react-alert-dialog";
import { Avatar } from "@virtari-packages/react-avatar";
import { Badge } from "@virtari-packages/react-badge";
import { BottomNav, BottomNavFab, BottomNavItem } from "@virtari-packages/react-bottom-nav";
import { Breadcrumb, BreadcrumbPage, BreadcrumbHome, BreadcrumbItem, BreadcrumbLink, BreadcrumbList, BreadcrumbSeparator } from "@virtari-packages/react-breadcrumb";
import { Button } from "@virtari-packages/react-button";
import { ButtonGroup } from "@virtari-packages/react-button-group";
import { Card, CardContent, CardDescription, CardFooter, CardHeader, CardTitle } from "@virtari-packages/react-card";
import { CheckboxField } from "@virtari-packages/react-checkbox";
import { Chip, ChipLabel, ChipRemove } from "@virtari-packages/react-chip";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@virtari-packages/react-collapsible";
import { Command } from "@virtari-packages/react-command";
import { Calendar } from "@virtari-packages/react-date-picker";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "@virtari-packages/react-dialog";
import { Drawer, DrawerBody, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle, DrawerTrigger } from "@virtari-packages/react-drawer";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@virtari-packages/react-dropdown-menu";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "@virtari-packages/react-empty-state";
import { ErrorPage, ErrorPageArt, ErrorPageDescription, ErrorPageMedia, ErrorPageTitle } from "@virtari-packages/react-error-page";
import { Fieldset, FieldsetLegend } from "@virtari-packages/react-fieldset";
import { FlagBr, FlagDe, FlagFr, FlagGb, FlagIr, FlagJp } from "@virtari-packages/react-flag";
import { IconAlignCenter, IconAlignLeft, IconAlignRight, IconArchive, IconBell, IconBold, IconCheck, IconChevronDown, IconChevronLeft, IconChevronRight, IconCopy, IconFileText, IconFolder, IconHome, IconInbox, IconItalic, IconLayoutGrid, IconList, IconPencil, IconPlus, IconSearch, IconSend, IconSettings, IconTrash, IconUnderline, IconUpload, IconUser, IconUsers } from "@virtari-packages/react-icons";
import { InputField } from "@virtari-packages/react-input";
import { Kbd } from "@virtari-packages/react-kbd";
import { Label } from "@virtari-packages/react-label";
import { LanguagePicker } from "@virtari-packages/react-language-picker";
import { Nav, NavItem, NavList } from "@virtari-packages/react-nav";
import { NumberInput } from "@virtari-packages/react-number-input";
import { OtpInput } from "@virtari-packages/react-otp-input";
import { PhoneInput } from "@virtari-packages/react-phone-input";
import { Popover, PopoverContent, PopoverTrigger } from "@virtari-packages/react-popover";
import { Progress } from "@virtari-packages/react-progress";
import { RadioField, RadioGroup } from "@virtari-packages/react-radio-group";
import { ScrollArea } from "@virtari-packages/react-scroll-area";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@virtari-packages/react-select";
import { Separator } from "@virtari-packages/react-separator";
import { Skeleton } from "@virtari-packages/react-skeleton";
import { Slider } from "@virtari-packages/react-slider";
import { ColorRing } from "@virtari-packages/react-color-ring";
import { Spinner } from "@virtari-packages/react-spinner";
import { Stepper, StepperStep } from "@virtari-packages/react-stepper";
import { Switch } from "@virtari-packages/react-switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@virtari-packages/react-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import { TagInput } from "@virtari-packages/react-tag-input";
import { Heading, Text } from "@virtari-packages/react-text";
import { TextareaField } from "@virtari-packages/react-textarea";
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineIndicator, TimelineItem, TimelineTitle } from "@virtari-packages/react-timeline";
import { ThemeSwitch } from "@virtari-packages/react-theme-switch";
import { playWave } from "@virtari-packages/react-wave";
import { toast } from "@virtari-packages/react-toast";
import { Toggle } from "@virtari-packages/react-toggle";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@virtari-packages/react-tooltip";
import { useSite } from "./useSite";

/* The code viewer brings its language parsers, so it loads only where it is shown. */
const CodeBlock = lazy(() => import("@virtari-packages/react-code").then(module => ({ default: module.CodeBlock })));
/* Recharts is large, so it loads with the specimen. */
const ChartSpecimen = lazy(() => import("./ChartSpecimen"));
/* The shader pack loads only where a shader is shown. */
const ShaderSpecimen = lazy(() => import("./ShaderSpecimen"));

/* One small, real composition per component. The gallery shows them at rest and each
   component page opens with the same one, live. */

type Specimen = {
  render: () => ReactNode;
  /** Drawn in the gallery instead of `render`, for components that start closed. */
  rest?: () => ReactNode;
  wide?: boolean;
  /** How much the gallery scales a tall composition down to stand in its tile. */
  fit?: number;
};

const line = (children: ReactNode) => <div className="sp-line">{children}</div>;
const narrow = (children: ReactNode) => <div className="sp-narrow">{children}</div>;
const stop = (event: { preventDefault: () => void }) => event.preventDefault();
type Say = (en: string, fa: string) => string;

function Tags() {
  const { say } = useSite();
  const [tags, setTags] = useState([say("design", "طراحی"), say("motion", "حرکت"), say("tokens", "توکن")]);
  return narrow(<div className="sp-stack"><Label>{say("Topics", "موضوع‌ها")}</Label><TagInput aria-label={say("Topics", "موضوع‌ها")} value={tags} onChange={setTags} placeholder={say("Add a tag", "افزودن برچسب")} /></div>);
}

function View() {
  const { say } = useSite();
  return (
    <div className="sp-rows">
      <SegmentedControl defaultValue="grid" aria-label={say("View", "نما")}>
        <SegmentedControlItem value="list" icon={<IconList size={16} />}>{say("List", "فهرست")}</SegmentedControlItem>
        <SegmentedControlItem value="grid" icon={<IconLayoutGrid size={16} />}>{say("Grid", "شبکه")}</SegmentedControlItem>
      </SegmentedControl>
      <SegmentedControl defaultValue="week" size="sm" aria-label={say("Period", "بازه")}>
        <SegmentedControlItem value="day">{say("Day", "روز")}</SegmentedControlItem>
        <SegmentedControlItem value="week">{say("Week", "هفته")}</SegmentedControlItem>
        <SegmentedControlItem value="month">{say("Month", "ماه")}</SegmentedControlItem>
        <SegmentedControlItem value="year">{say("Year", "سال")}</SegmentedControlItem>
      </SegmentedControl>
    </div>
  );
}

function Language() {
  const [locale, setLocale] = useState("fa");
  return narrow(<LanguagePicker value={locale} onChange={setLocale} preferredLocales={["en", "fa", "ar"]} />);
}

/** A range and a single value, each with the number it sets written beside its name. */
function Range() {
  const { say, number } = useSite();
  const [price, setPrice] = useState([25, 70]);
  const [radius, setRadius] = useState([12]);
  return (
    <div className="sp-narrow sp-stack">
      <div className="sp-pair"><Text weight="medium">{say("Price per night", "قیمت هر شب")}</Text><Text tone="muted" className="sp-num">{say(`€${price[0]} to €${price[1]}`, `${number(price[0])} تا ${number(price[1])} یورو`)}</Text></div>
      <Slider aria-label={say("Price per night", "قیمت هر شب")} value={price} onValueChange={setPrice} />
      <div className="sp-pair"><Text weight="medium">{say("Distance", "فاصله")}</Text><Text tone="muted" className="sp-num">{say(`${radius[0]} km`, `${number(radius[0])} کیلومتر`)}</Text></div>
      <Slider aria-label={say("Distance", "فاصله")} max={40} value={radius} onValueChange={setRadius} />
    </div>
  );
}

/** One card that changes, so the wave stays in its frame. */
function WaveCard() {
  const { say } = useSite(), card = useRef<HTMLDivElement>(null);
  const [paid, setPaid] = useState(false);
  return <Card ref={card} className="sp-narrow"><CardHeader><CardTitle>{paid ? say("Payment received", "پرداخت انجام شد") : say("Team plan", "طرح تیمی")}</CardTitle><CardDescription>{paid ? say("The receipt is in your inbox.", "رسید در ایمیل شماست.") : say("Five seats, billed each month.", "پنج نفر، پرداخت ماهانه.")}</CardDescription></CardHeader><CardFooter><Button fullWidth onClick={event => void playWave({ target: card.current, origin: event.currentTarget, update: () => setPaid(!paid) })}>{paid ? say("Start again", "دوباره") : say("Pay now", "پرداخت")}</Button></CardFooter></Card>;
}

/** Its own small state: the specimen shows the control, the site keeps its theme. */
function Ring() {
  const { say, number } = useSite();
  return <ColorRing size="sm" label={say("Accent", "رنگ تأکید")} formatValue={hue => `${number(hue)}°`} defaultValue={292} />;
}

function Theme() {
  const { say } = useSite();
  const [dark, setDark] = useState(false);
  return <div className="sp-rows"><div className="sp-line">{(["sky", "pill", "dial"] as const).map(look => <ThemeSwitch key={look} look={look} effect="none" size="lg" checked={dark} onCheckedChange={setDark} aria-label={say(`Dark theme, ${look} look`, `تم تیره، طرح ${look}`)} />)}</div><Text size="2" tone="muted">{dark ? say("Dark", "تیره") : say("Light", "روشن")}</Text></div>;
}

function Pages() {
  const { say, number } = useSite();
  const [page, setPage] = useState(2);
  return (
    <nav className="sp-line sp-pages" aria-label={say("Pages", "صفحه‌ها")}>
      <Button iconOnly variant="ghost" color="contrast" aria-label={say("Previous page", "صفحهٔ قبل")} disabled={page === 1} onClick={() => setPage(page - 1)}><IconChevronLeft className="docs-directional-icon" size={18} /></Button>
      {[1, 2, 3, 4, 5].map(item => <Button key={item} iconOnly variant={item === page ? "solid" : "ghost"} color={item === page ? "primary" : "contrast"} aria-current={item === page ? "page" : undefined} aria-label={say(`Page ${item}`, `صفحهٔ ${number(item)}`)} onClick={() => setPage(item)}>{number(item)}</Button>)}
      <Button iconOnly variant="ghost" color="contrast" aria-label={say("Next page", "صفحهٔ بعد")} disabled={page === 5} onClick={() => setPage(page + 1)}><IconChevronRight className="docs-directional-icon" size={18} /></Button>
    </nav>
  );
}

function S({ children }: { children: (say: Say) => ReactNode }) {
  const { say } = useSite();
  return <>{children(say)}</>;
}

const s = (render: (say: Say) => ReactNode, wide = false, fit?: number): Specimen => ({ render: () => <S>{render}</S>, wide, fit });
/** An overlay starts closed. The gallery draws it as it looks once open; the live stage shows that picture with the working trigger under it. */
const opened = (id: string, render: (say: Say) => ReactNode, className = "") => {
  const live = SPECIMENS[id].render;
  const rest = () => <div className={`sp-open ${className}`}><S>{render}</S></div>;
  SPECIMENS[id] = { ...SPECIMENS[id], rest, render: () => <div className="sp-shown"><div inert aria-hidden="true">{rest()}</div>{live()}</div> };
};

const step = (index: number) => ({ background: `var(--vds-color-primary-${index})` });

export const SPECIMENS: Record<string, Specimen> = {
  button: s(say => <div className="sp-rows">
    {line(<><Button size="lg" leftSection={<IconSend size={18} />}>{say("Publish", "انتشار")}</Button><Button size="lg" variant="soft">{say("Save draft", "ذخیرهٔ پیش‌نویس")}</Button></>)}
    {line(<><Button variant="outline" color="contrast">{say("Preview", "پیش‌نمایش")}</Button><Button variant="ghost" color="contrast">{say("Cancel", "انصراف")}</Button><Button iconOnly variant="soft" color="danger" aria-label={say("Delete", "حذف")}><IconTrash size={18} /></Button></>)}
  </div>, false, 0.82),
  "button-group": s(say => <div className="sp-rows">
    {line(<><ButtonGroup variant="outline" color="contrast"><Button iconOnly aria-label={say("Bold", "ضخیم")}><IconBold size={18} /></Button><Button iconOnly aria-label={say("Italic", "مورب")}><IconItalic size={18} /></Button><Button iconOnly aria-label={say("Underline", "زیرخط")}><IconUnderline size={18} /></Button></ButtonGroup>
      <ButtonGroup variant="outline" color="contrast"><Button iconOnly aria-label={say("Align to the start", "تراز از ابتدا")}><IconAlignLeft className="docs-directional-icon" size={18} /></Button><Button iconOnly aria-label={say("Align to the centre", "تراز وسط")}><IconAlignCenter size={18} /></Button><Button iconOnly aria-label={say("Align to the end", "تراز از انتها")}><IconAlignRight className="docs-directional-icon" size={18} /></Button></ButtonGroup></>)}
    <ButtonGroup><Button>{say("Save changes", "ذخیرهٔ تغییرها")}</Button><Button iconOnly aria-label={say("More ways to save", "راه‌های دیگر ذخیره")}><IconChevronDown size={18} /></Button></ButtonGroup>
  </div>, false, 0.85),
  form: s(say => <Card className="sp-narrow"><CardHeader><CardTitle>{say("Sign in", "ورود")}</CardTitle></CardHeader><CardContent><form className="sp-stack" onSubmit={stop}><InputField label={say("Email", "ایمیل")} type="email" defaultValue="sara@example.com" /><InputField label={say("Password", "گذرواژه")} type="password" defaultValue="lisbon-2027" /><Button type="submit" fullWidth>{say("Continue", "ادامه")}</Button></form></CardContent></Card>, false, 0.72),
  input: s(say => <div className="sp-narrow sp-stack"><InputField label={say("Project name", "نام پروژه")} defaultValue={say("Spring launch", "عرضهٔ بهار")} /><InputField label={say("Web address", "نشانی وب")} placeholder="spring-launch" description={say("Letters, numbers and dashes.", "حرف، عدد و خط تیره.")} /></div>, false, 0.9),
  "number-input": s(say => <div className="sp-card sp-set"><div className="sp-pair"><Label htmlFor="sp-guests">{say("Guests", "مهمان‌ها")}</Label><div className="sp-number"><NumberInput id="sp-guests" defaultValue={4} min={1} max={20} /></div></div><div className="sp-pair"><Label htmlFor="sp-nights">{say("Nights", "شب‌ها")}</Label><div className="sp-number"><NumberInput id="sp-nights" defaultValue={2} min={1} max={30} /></div></div></div>),
  "otp-input": s(say => <div className="sp-rows"><OtpInput length={6} defaultValue="4827" label={say("Code from your email", "کد ارسال‌شده به ایمیل")} /><Text size="2" tone="muted">{say("New code in 0:42", "کد تازه تا ۰:۴۲")}</Text></div>, false, 0.8),
  textarea: s(say => narrow(<TextareaField label={say("Message", "پیام")} rows={4} defaultValue={say("The new version is ready for you to try. Tell us what feels slow.", "نسخهٔ تازه آمادهٔ امتحان است. بگویید کجا کند است.")} description={say("Sent to the whole team.", "برای همهٔ تیم فرستاده می‌شود.")} />)),
  editor: s(say => <Card className="sp-narrow"><CardContent><ButtonGroup size="sm" variant="ghost" color="contrast"><Button aria-label={say("Bold", "ضخیم")}><IconBold size={16} /></Button><Button aria-label={say("Italic", "مورب")}><IconItalic size={16} /></Button><Button aria-label={say("Underline", "زیرخط")}><IconUnderline size={16} /></Button><Button aria-label={say("List", "فهرست")}><IconList size={16} /></Button></ButtonGroup><Separator /><Heading level={3} size="4">{say("Release notes", "یادداشت انتشار")}</Heading><Text as="p" size="3">{say("Write ", "بنویسید ")}<strong>{say("rich text", "متن غنی")}</strong>{say(" with tables, lists and commands.", " با جدول، فهرست و فرمان.")}</Text></CardContent></Card>),
  "yoopta-editor": s(say => <Card className="sp-narrow"><CardContent><Heading level={3} size="5">{say("Meeting notes", "یادداشت جلسه")}</Heading><Text as="p" size="2" tone="muted">{say("Type / for blocks", "برای بلوک‌ها / بزنید")}</Text><CheckboxField label={say("Share the draft", "اشتراک پیش‌نویس")} defaultChecked /><CheckboxField label={say("Book the room", "رزرو اتاق")} /></CardContent></Card>, false, 0.9),
  code: { wide: true, render: () => <div className="sp-wide" dir="ltr"><Suspense fallback={null}><CodeBlock renderer="static" language="tsx" filename="App.tsx" code={'import { Button } from "@/components/ui/button";\n\n<Button color="primary" onClick={publish}>\n  Publish\n</Button>'} /></Suspense></div> },
  select: s(say => <div className="sp-narrow sp-stack"><Label htmlFor="sp-region">{say("Region", "منطقه")}</Label><Select defaultValue="fra"><SelectTrigger id="sp-region"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="fra">{say("Frankfurt", "فرانکفورت")}</SelectItem><SelectItem value="tyo">{say("Tokyo", "توکیو")}</SelectItem><SelectItem value="yyz">{say("Toronto", "تورنتو")}</SelectItem><SelectItem value="gru">{say("São Paulo", "سائوپائولو")}</SelectItem></SelectContent></Select><Text size="2" tone="muted">{say("Your data stays in this region.", "داده‌های شما در همین منطقه می‌ماند.")}</Text></div>),
  checkbox: s(say => <Fieldset><FieldsetLegend>{say("Email me about", "برایم ایمیل بفرست دربارهٔ")}</FieldsetLegend><CheckboxField label={say("Product updates", "به‌روزرسانی محصول")} description={say("New components and fixes.", "کامپوننت‌ها و اصلاح‌های تازه.")} defaultChecked /><CheckboxField label={say("Weekly summary", "خلاصهٔ هفتگی")} defaultChecked /><CheckboxField label={say("Events near me", "رویدادهای نزدیک من")} /></Fieldset>, false, 0.8),
  "radio-group": s(say => <RadioGroup defaultValue="team" aria-label={say("Who can see this", "چه کسی ببیند")}><RadioField value="me" label={say("Only me", "فقط من")} description={say("A private draft.", "پیش‌نویس خصوصی.")} /><RadioField value="team" label={say("My team", "تیم من")} description={say("12 people can comment.", "۱۲ نفر می‌توانند نظر بدهند.")} /><RadioField value="link" label={say("Anyone with the link", "هر کس پیوند را دارد")} /></RadioGroup>, false, 0.85),
  "segmented-control": { render: () => <View /> },
  wave: { render: () => <WaveCard /> },
  "theme-switch": { render: () => <Theme /> },
  switch: s(say => <div className="sp-card sp-set"><div className="sp-pair"><Label htmlFor="sp-switch">{say("Notifications", "اعلان‌ها")}</Label><Switch id="sp-switch" defaultChecked /></div><div className="sp-pair"><Label htmlFor="sp-sound">{say("Sounds", "صداها")}</Label><Switch id="sp-sound" /></div><div className="sp-pair"><Label htmlFor="sp-quiet">{say("Quiet at night", "سکوت شبانه")}</Label><Switch id="sp-quiet" defaultChecked /></div></div>),
  toggle: s(say => line(<><Toggle size="lg" defaultPressed aria-label={say("Bold", "ضخیم")}><IconBold size={20} /></Toggle><Toggle size="lg" aria-label={say("Italic", "مورب")}><IconItalic size={20} /></Toggle><Toggle size="lg" defaultPressed aria-label={say("Underline", "زیرخط")}><IconUnderline size={20} /></Toggle><Toggle size="lg" variant="outline" aria-label={say("List", "فهرست")}><IconList size={20} /></Toggle><Toggle size="lg" variant="outline" defaultPressed aria-label={say("Grid", "شبکه")}><IconLayoutGrid size={20} /></Toggle></>)),
  slider: { render: () => <Range /> },
  "color-picker": s(say => <div className="sp-rows"><div className="sp-swatches" role="img" aria-label={say("Brand color steps", "پله‌های رنگ برند")}>{[3, 4, 5, 6, 7, 8, 9, 10, 11].map(index => <i key={index} data-on={index === 9 || undefined} style={step(index)} />)}</div><Text size="2" tone="muted">{say("Ultraviolet, step 9 of 12", "فرابنفش، پلهٔ ۹ از ۱۲")}</Text></div>),
  "color-ring": { render: () => <Ring /> },
  "date-picker": s(say => <Calendar aria-label={say("Date", "تاریخ")} defaultValue={parseDate("2027-03-12")} />, false, 0.72),
  "phone-input": s(say => <div className="sp-narrow sp-stack"><Label>{say("Mobile number", "شمارهٔ همراه")}</Label><PhoneInput aria-label={say("Mobile number", "شمارهٔ همراه")} placeholder={say("Phone number", "شمارهٔ تلفن")} /><Text size="2" tone="muted">{say("Only used for delivery updates.", "فقط برای خبر ارسال استفاده می‌شود.")}</Text></div>),
  "language-picker": { render: () => <Language /> },
  "file-upload": s(say => <div className="sp-narrow sp-stack"><div className="sp-drop"><IconUpload size={22} /><Text size="2">{say("Drop files or browse", "فایل را رها کنید یا انتخاب کنید")}</Text></div><div className="sp-file"><IconFileText size={20} /><div className="sp-stack"><div className="sp-pair"><Text size="2" weight="medium" dir="ltr">brief.pdf</Text><Text size="2" tone="muted" className="sp-num">{say("64%", "۶۴٪")}</Text></div><Progress value={64} size="sm" aria-label={say("Uploading brief.pdf", "بارگذاری brief.pdf")} /></div></div></div>, false, 0.9),
  label: s(say => narrow(<InputField label={say("Workspace name", "نام فضای کار")} required defaultValue={say("Studio North", "استودیو شمال")} description={say("Shown to everyone you invite.", "به همهٔ مهمان‌ها نشان داده می‌شود.")} />)),
  fieldset: s(say => <Fieldset className="sp-narrow"><FieldsetLegend>{say("Delivery", "ارسال")}</FieldsetLegend><CheckboxField label={say("Leave at the door", "تحویل پشت در")} defaultChecked /><CheckboxField label={say("Ring the bell", "زنگ بزنید")} /><InputField label={say("Note for the courier", "یادداشت برای پیک")} placeholder={say("Blue gate, second floor", "در آبی، طبقهٔ دوم")} /></Fieldset>, false, 0.8),
  "tag-input": { render: () => <Tags /> },
  avatar: s(say => <div className="sp-rows">{line(<><Avatar size="xl" fallback="SA" colorKey="sa" /><Avatar size="lg" fallback="MK" colorKey="mk" /><Avatar size="md" fallback="LO" colorKey="lo" /><Avatar size="sm" fallback="NT" colorKey="nt" /><Avatar size="xs" fallback="RB" colorKey="rb" /></>)}<div className="sp-person"><Avatar size="md" fallback="SA" colorKey="sa" /><div><Text weight="medium">{say("Sara Amini", "سارا امینی")}</Text><Text size="2" tone="muted">{say("Design lead", "سرپرست طراحی")}</Text></div></div></div>),
  badge: s(say => <div className="sp-rows">{line(<><Badge color="success">{say("Live", "فعال")}</Badge><Badge color="warning">{say("In review", "در بررسی")}</Badge><Badge color="danger">{say("Failed", "ناموفق")}</Badge><Badge color="neutral">{say("Draft", "پیش‌نویس")}</Badge></>)}{line(<><Badge variant="solid" color="primary">{say("New", "تازه")}</Badge><Badge variant="outline" color="neutral">{say("Beta", "آزمایشی")}</Badge><Badge variant="solid" color="danger">{say("12", "۱۲")}</Badge></>)}</div>),
  chip: s(say => <div className="sp-rows">{line(<><Chip variant="primary" interactive><ChipLabel>{say("Design", "طراحی")}</ChipLabel></Chip><Chip interactive><ChipLabel>{say("Research", "پژوهش")}</ChipLabel></Chip><Chip interactive><ChipLabel>{say("Code", "کد")}</ChipLabel></Chip></>)}{line(<><Chip><ChipLabel>{say("Tehran", "تهران")}</ChipLabel><ChipRemove aria-label={say("Remove Tehran", "حذف تهران")} /></Chip><Chip><ChipLabel>{say("Remote", "دورکار")}</ChipLabel><ChipRemove aria-label={say("Remove Remote", "حذف دورکار")} /></Chip></>)}</div>),
  flag: { render: () => line(<><FlagIr size="xl" /><FlagJp size="xl" /><FlagBr size="xl" /><FlagDe size="xl" /><FlagFr size="xl" /><FlagGb size="xl" /></>) },
  card: s(say => <Card className="sp-narrow"><CardHeader><div className="sp-pair"><CardTitle>{say("Team plan", "طرح تیمی")}</CardTitle><Badge color="primary">{say("Popular", "پرطرفدار")}</Badge></div><CardDescription>{say("Up to 12 people, billed monthly.", "تا ۱۲ نفر، پرداخت ماهانه.")}</CardDescription></CardHeader><CardContent><p className="sp-price">{say("$24", "۲۴ دلار")}<small>{say("per seat", "هر نفر")}</small></p></CardContent><CardFooter><Button fullWidth>{say("Choose plan", "انتخاب طرح")}</Button></CardFooter></Card>, false, 0.8),
  heading: s(say => <div className="sp-narrow sp-stack"><Heading level={3} size="7">{say("Good morning", "صبح بخیر")}</Heading><Heading level={4} size="4">{say("Three things need you today", "سه کار امروز با شماست")}</Heading><Heading level={5} size="2">{say("Reviews, a release and one invoice", "بازبینی، انتشار و یک صورت‌حساب")}</Heading></div>),
  text: s(say => <div className="sp-narrow sp-stack"><Text as="p" size="5" weight="medium">{say("Lead text opens a page.", "متن آغازین صفحه را باز می‌کند.")}</Text><Text as="p" size="3">{say("Body text is set for long reading, with room between the lines.", "متن اصلی برای خواندن طولانی است و میان خط‌ها جا دارد.")}</Text><Text as="p" size="2" tone="muted">{say("Supporting text, one step quieter.", "متن کمکی، یک پله آرام‌تر.")}</Text></div>),
  separator: s(say => <div className="sp-card sp-stack"><Text weight="medium">{say("Account", "حساب")}</Text><Separator /><Text weight="medium">{say("Billing", "صورت‌حساب")}</Text><Separator /><Text weight="medium">{say("Team", "تیم")}</Text></div>),
  kbd: s(say => <div className="sp-card sp-set">{([["Search", "جست‌وجو", ["Ctrl", "K"]], ["Copy link", "کپی پیوند", ["Ctrl", "Shift", "C"]], ["Undo", "بازگردانی", ["Ctrl", "Z"]]] as const).map(([en, fa, keys]) => <div key={en} className="sp-pair"><Text>{say(en, fa)}</Text><span className="sp-keys" dir="ltr">{keys.map(key => <Kbd key={key}>{key}</Kbd>)}</span></div>)}</div>),
  progress: s(say => <div className="sp-narrow sp-stack"><div className="sp-pair"><Text weight="medium">{say("Uploading 3 files", "بارگذاری ۳ فایل")}</Text><Text tone="muted" className="sp-num">{say("64%", "۶۴٪")}</Text></div><Progress value={64} aria-label={say("Uploading", "بارگذاری")} /><div className="sp-pair"><Text weight="medium">{say("Storage", "فضا")}</Text><Text tone="muted" className="sp-num">{say("9.1 of 10 GB", "۹٫۱ از ۱۰ گیگ")}</Text></div><Progress value={91} size="sm" color="warning" aria-label={say("Storage used", "فضای پرشده")} /></div>),
  skeleton: { render: () => <div className="sp-card sp-stack"><div className="sp-line sp-start"><Skeleton circle width={44} height={44} /><div className="sp-stack sp-grow"><Skeleton width="70%" height={12} /><Skeleton width="45%" height={12} /></div></div><Skeleton width="100%" height={64} /></div> },
  spinner: s(say => <div className="sp-rows">{line(<><Spinner label={say("Loading", "در حال بارگذاری")} /><Text tone="muted">{say("Saving changes", "در حال ذخیره")}</Text></>)}<Button loading>{say("Publishing", "در حال انتشار")}</Button></div>),
  "empty-state": s(say => <EmptyState size="sm"><EmptyStateIcon><IconInbox /></EmptyStateIcon><EmptyStateTitle>{say("Nothing to review", "چیزی برای بررسی نیست")}</EmptyStateTitle><EmptyStateDescription>{say("New requests land here.", "درخواست‌های تازه اینجا می‌آیند.")}</EmptyStateDescription><EmptyStateActions><Button size="sm" variant="soft">{say("Invite a reviewer", "دعوت از بازبین")}</Button></EmptyStateActions></EmptyState>, false, 0.9),
  "error-page": s(say => <ErrorPage fill="region"><ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia><ErrorPageTitle level={2}>{say("Something broke", "مشکلی پیش آمد")}</ErrorPageTitle><ErrorPageDescription>{say("Your work is saved. Try again.", "کارتان ذخیره شده است. دوباره تلاش کنید.")}</ErrorPageDescription></ErrorPage>, false, 0.5),
  dialog: s(say => <Dialog><DialogTrigger asChild><Button variant="soft">{say("Open the dialog", "باز کردن دیالوگ")}</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{say("Rename project", "تغییر نام پروژه")}</DialogTitle><DialogDescription>{say("Everyone in the workspace sees the new name.", "همه نام تازه را می‌بینند.")}</DialogDescription></DialogHeader><DialogBody><InputField label={say("Name", "نام")} defaultValue={say("Spring launch", "عرضهٔ بهار")} /></DialogBody><DialogFooter><DialogClose asChild><Button>{say("Save", "ذخیره")}</Button></DialogClose></DialogFooter></DialogContent></Dialog>),
  drawer: s(say => <Drawer><DrawerTrigger asChild><Button variant="soft">{say("Open the drawer", "باز کردن کشو")}</Button></DrawerTrigger><DrawerContent><DrawerHeader><DrawerTitle>{say("Filters", "فیلترها")}</DrawerTitle><DrawerDescription>{say("Drag down to close.", "برای بستن به پایین بکشید.")}</DrawerDescription></DrawerHeader><DrawerBody><CheckboxField label={say("Only my tasks", "فقط کارهای من")} defaultChecked /></DrawerBody></DrawerContent></Drawer>),
  "alert-dialog": s(say => <AlertDialog><AlertDialogTrigger asChild><Button variant="soft" color="danger">{say("Delete project", "حذف پروژه")}</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{say("Delete this project?", "این پروژه حذف شود؟")}</AlertDialogTitle><AlertDialogDescription>{say("Its files are removed for everyone.", "فایل‌های آن برای همه حذف می‌شود.")}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{say("Keep it", "بماند")}</AlertDialogCancel><AlertDialogAction>{say("Delete", "حذف")}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>),
  "dropdown-menu": s(say => <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" color="contrast" rightSection={<IconChevronDown size={16} />}>{say("Options", "گزینه‌ها")}</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem><IconPencil size={16} />{say("Rename", "تغییر نام")}</DropdownMenuItem><DropdownMenuItem><IconCopy size={16} />{say("Duplicate", "ساخت نسخه")}</DropdownMenuItem><DropdownMenuItem><IconArchive size={16} />{say("Archive", "بایگانی")}</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem><IconTrash size={16} />{say("Delete", "حذف")}</DropdownMenuItem></DropdownMenuContent></DropdownMenu>),
  popover: s(say => <Popover><PopoverTrigger asChild><Button variant="outline" color="contrast" leftSection={<IconUsers size={16} />}>{say("Share", "اشتراک")}</Button></PopoverTrigger><PopoverContent><InputField label={say("Invite by email", "دعوت با ایمیل")} placeholder="sara@example.com" /></PopoverContent></Popover>),
  tooltip: s(say => <TooltipProvider><Tooltip><TooltipTrigger asChild><Button iconOnly size="lg" variant="outline" color="contrast" aria-label={say("Settings", "تنظیمات")}><IconSettings size={20} /></Button></TooltipTrigger><TooltipContent arrow>{say("Settings", "تنظیمات")}</TooltipContent></Tooltip></TooltipProvider>),
  toast: s(say => <Button variant="soft" leftSection={<IconCopy size={16} />} onClick={() => toast.success(say("Link copied", "پیوند کپی شد"))}>{say("Copy link", "کپی پیوند")}</Button>),
  command: s(say => <Card className="sp-command"><Command.Root label={say("Commands", "فرمان‌ها")}><Command.Input placeholder={say("Search actions", "جست‌وجوی فرمان")} /><Command.List><Command.Item value="new" leftSection={<IconPlus size={16} />}>{say("New project", "پروژهٔ تازه")}</Command.Item><Command.Item value="find" leftSection={<IconSearch size={16} />}>{say("Find a file", "یافتن فایل")}</Command.Item><Command.Item value="settings" leftSection={<IconSettings size={16} />}>{say("Settings", "تنظیمات")}</Command.Item></Command.List></Command.Root></Card>),
  header: s(say => <div className="sp-bar"><strong>Virtari</strong><Button size="sm" variant="ghost" color="contrast">{say("Docs", "مستندات")}</Button><Button size="sm" variant="ghost" color="contrast">{say("Pricing", "قیمت")}</Button><span className="sp-grow" /><Button size="sm" iconOnly variant="ghost" color="contrast" aria-label={say("Search", "جست‌وجو")}><IconSearch size={18} /></Button><Button size="sm">{say("Sign in", "ورود")}</Button></div>, true),
  nav: s(say => <Nav aria-label={say("Sample", "نمونه")} variant="filled" currentPath="#files"><NavList><NavItem href="#home" icon={<IconHome size={18} />} label={say("Home", "خانه")} onClick={stop} /><NavItem href="#files" icon={<IconFolder size={18} />} label={say("Files", "فایل‌ها")} onClick={stop} /><NavItem href="#people" icon={<IconUsers size={18} />} label={say("People", "افراد")} onClick={stop} /></NavList></Nav>),
  "bottom-nav": s(say => <div className="sp-phone"><BottomNav position="static" currentPath="#home" aria-label={say("Sample", "نمونه")}><BottomNavItem href="#home" icon={<IconHome size={22} />} label={say("Home", "خانه")} onClick={stop} /><BottomNavItem href="#find" icon={<IconSearch size={22} />} label={say("Search", "جست‌وجو")} onClick={stop} /><BottomNavFab icon={<IconPlus size={24} />} label={say("Add", "افزودن")} /><BottomNavItem href="#alerts" icon={<IconBell size={22} />} label={say("Alerts", "هشدارها")} badge={3} onClick={stop} /><BottomNavItem href="#you" icon={<IconUser size={22} />} label={say("You", "شما")} onClick={stop} /></BottomNav></div>, true),
  sidebar: s(say => <div className="sp-side"><Text size="2" tone="muted" weight="medium">{say("Workspace", "فضای کار")}</Text><Nav aria-label={say("Sample", "نمونه")} orientation="vertical" variant="filled" currentPath="#inbox"><NavList><NavItem href="#inbox" icon={<IconInbox size={18} />} label={say("Inbox", "صندوق")} onClick={stop} /><NavItem href="#files" icon={<IconFolder size={18} />} label={say("Files", "فایل‌ها")} onClick={stop} /><NavItem href="#alerts" icon={<IconBell size={18} />} label={say("Alerts", "هشدارها")} onClick={stop} /><NavItem href="#settings" icon={<IconSettings size={18} />} label={say("Settings", "تنظیمات")} onClick={stop} /></NavList></Nav></div>, false, 0.85),
  breadcrumb: s(say => <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbHome href="#" onClick={stop} /></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbLink href="#" onClick={stop}>{say("Projects", "پروژه‌ها")}</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{say("Brief", "شرح کار")}</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>),
  tabs: s(say => <Tabs defaultValue="design" className="sp-narrow"><TabsList><TabsTrigger value="design">{say("Design", "طراحی")}</TabsTrigger><TabsTrigger value="code">{say("Code", "کد")}</TabsTrigger><TabsTrigger value="test">{say("Test", "آزمایش")}</TabsTrigger></TabsList><TabsContent value="design"><Text tone="muted">{say("Three frames, updated today.", "سه قاب، به‌روز امروز.")}</Text></TabsContent><TabsContent value="code"><Text tone="muted">{say("Two open changes.", "دو تغییر باز.")}</Text></TabsContent><TabsContent value="test"><Text tone="muted">{say("All checks passed.", "همه بررسی‌ها موفق بود.")}</Text></TabsContent></Tabs>),
  accordion: s(say => <Accordion type="single" collapsible defaultValue="a" className="sp-narrow"><AccordionItem value="a"><AccordionTrigger>{say("Can I change plans?", "می‌توانم طرح را عوض کنم؟")}</AccordionTrigger><AccordionContent>{say("Yes, at any time. The price follows from the next invoice.", "بله، هر زمان. قیمت از صورت‌حساب بعدی تغییر می‌کند.")}</AccordionContent></AccordionItem><AccordionItem value="b"><AccordionTrigger>{say("Is there a trial?", "دورهٔ آزمایشی دارد؟")}</AccordionTrigger><AccordionContent>{say("Fourteen days.", "چهارده روز.")}</AccordionContent></AccordionItem><AccordionItem value="c"><AccordionTrigger>{say("Who owns the code?", "کد مال کیست؟")}</AccordionTrigger><AccordionContent>{say("You do.", "خود شما.")}</AccordionContent></AccordionItem></Accordion>, false, 0.9),
  collapsible: s(say => <Collapsible defaultOpen className="sp-stack sp-narrow"><CollapsibleTrigger asChild><Button variant="soft" color="contrast" rightSection={<IconChevronDown size={16} />}>{say("Order details", "جزئیات سفارش")}</Button></CollapsibleTrigger><CollapsibleContent><div className="sp-card sp-set"><div className="sp-pair"><Text>{say("Two items", "دو کالا")}</Text><Text tone="muted" className="sp-num">{say("€84", "۸۴ یورو")}</Text></div><div className="sp-pair"><Text>{say("Delivery", "ارسال")}</Text><Text tone="muted">{say("Monday", "دوشنبه")}</Text></div></div></CollapsibleContent></Collapsible>),
  "scroll-area": s(say => <div className="sp-card sp-well"><ScrollArea className="sp-scroll" type="always" viewportProps={{ "aria-label": say("Cities", "شهرها"), role: "region" }}><div className="sp-stack">{[["Tehran", "تهران"], ["Toronto", "تورنتو"], ["Tokyo", "توکیو"], ["Berlin", "برلین"], ["Lisbon", "لیسبون"], ["Oslo", "اسلو"], ["Lima", "لیما"], ["Seoul", "سئول"]].map(([en, fa]) => <Text key={en}>{say(en, fa)}</Text>)}</div></ScrollArea></div>),
  stepper: s(say => <div className="sp-wide"><Stepper activeStep={1} aria-label={say("Order", "سفارش")}><StepperStep label={say("Cart", "سبد")} /><StepperStep label={say("Address", "نشانی")} /><StepperStep label={say("Payment", "پرداخت")} /></Stepper></div>, true),
  timeline: s(say => <Timeline size="sm"><TimelineItem status="complete"><TimelineIndicator /><TimelineConnector /><TimelineContent><TimelineTitle>{say("Order placed", "ثبت سفارش")}</TimelineTitle><TimelineDescription>{say("Saturday, 09:12", "شنبه، ۰۹:۱۲")}</TimelineDescription></TimelineContent></TimelineItem><TimelineItem status="complete"><TimelineIndicator /><TimelineConnector /><TimelineContent><TimelineTitle>{say("Packed", "بسته‌بندی")}</TimelineTitle><TimelineDescription>{say("Monday, 14:30", "دوشنبه، ۱۴:۳۰")}</TimelineDescription></TimelineContent></TimelineItem><TimelineItem status="active"><TimelineIndicator /><TimelineContent><TimelineTitle>{say("On its way", "در راه")}</TimelineTitle><TimelineDescription>{say("Arrives today", "امروز می‌رسد")}</TimelineDescription></TimelineContent></TimelineItem></Timeline>, false, 0.9),
  flow: s(say => <div className="sp-line sp-flow"><Card size="sm"><CardContent>{say("Request", "درخواست")}</CardContent></Card><i /><Card size="sm"><CardContent>{say("Review", "بازبینی")}</CardContent></Card><i /><Card size="sm"><CardContent>{say("Approve", "تأیید")}</CardContent></Card></div>, true),
  carousel: { render: () => <div className="sp-rows"><div className="sp-slides">{[7, 9, 11].map((index, at) => <i key={index} data-on={at === 1 || undefined} style={step(index)} />)}</div><div className="sp-dots">{[0, 1, 2, 3].map(dot => <i key={dot} data-on={dot === 1 || undefined} />)}</div></div> },
  charts: { wide: true, render: () => <div className="sp-wide sp-chart"><Suspense fallback={null}><ChartSpecimen /></Suspense></div> },
  shaders: { wide: true, render: () => <div className="sp-wide"><Suspense fallback={null}><ShaderSpecimen /></Suspense></div> },
  table: s(say => <div className="sp-wide"><Table><TableHeader><TableRow><TableHead>{say("Project", "پروژه")}</TableHead><TableHead>{say("Status", "وضعیت")}</TableHead><TableHead>{say("Owner", "مسئول")}</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>{say("Website", "وب‌سایت")}</TableCell><TableCell><Badge color="success">{say("Live", "فعال")}</Badge></TableCell><TableCell>{say("Sara", "سارا")}</TableCell></TableRow><TableRow><TableCell>{say("Mobile app", "اپ موبایل")}</TableCell><TableCell><Badge color="warning">{say("In review", "در بررسی")}</Badge></TableCell><TableCell>{say("Milan", "میلان")}</TableCell></TableRow><TableRow><TableCell>{say("Brand film", "فیلم برند")}</TableCell><TableCell><Badge color="neutral">{say("Draft", "پیش‌نویس")}</Badge></TableCell><TableCell>{say("Leo", "لئو")}</TableCell></TableRow></TableBody></Table></div>, true, 0.9),
  pagination: { render: () => <Pages /> },
};

/* These share a specimen: the page shows a fuller version of the same component. */
SPECIMENS["data-table"] = SPECIMENS.table;

opened("dialog", say => <><strong>{say("Rename project", "تغییر نام پروژه")}</strong><span>{say("Everyone sees the new name.", "همه نام تازه را می‌بینند.")}</span><span className="sp-field">{say("Spring launch", "عرضهٔ بهار")}</span><div className="sp-end"><Button size="sm" variant="ghost" color="contrast">{say("Cancel", "انصراف")}</Button><Button size="sm">{say("Save", "ذخیره")}</Button></div></>);
opened("alert-dialog", say => <><strong>{say("Delete this project?", "این پروژه حذف شود؟")}</strong><span>{say("Its 48 files go with it. This cannot be undone.", "۴۸ فایل آن هم حذف می‌شود و برگشتی ندارد.")}</span><div className="sp-end"><Button size="sm" variant="ghost" color="contrast">{say("Keep it", "بماند")}</Button><Button size="sm" color="danger">{say("Delete", "حذف")}</Button></div></>);
opened("drawer", say => <><i className="sp-handle" /><strong>{say("Filters", "فیلترها")}</strong><CheckboxField label={say("Only my tasks", "فقط کارهای من")} defaultChecked /><CheckboxField label={say("Due this week", "مهلت این هفته")} /><Button size="sm" fullWidth>{say("Show 12 tasks", "نمایش ۱۲ کار")}</Button></>, "sp-sheet");
opened("popover", say => <><InputField label={say("Invite by email", "دعوت با ایمیل")} placeholder="sara@example.com" /><Button size="sm">{say("Send invite", "ارسال دعوت")}</Button></>);
opened("dropdown-menu", say => <>{([[IconPencil, "Rename", "تغییر نام"], [IconCopy, "Duplicate", "ساخت نسخه"], [IconArchive, "Archive", "بایگانی"], [IconTrash, "Delete", "حذف"]] as const).map(([Icon, en, fa], index) => <span key={en} className="sp-item" data-active={index === 1 || undefined}><Icon size={16} />{say(en, fa)}</span>)}</>, "sp-menu");
opened("toast", say => <><IconCheck size={18} /><strong>{say("Link copied", "پیوند کپی شد")}</strong><Button size="sm" variant="ghost">{say("Undo", "بازگردانی")}</Button></>, "sp-toast");
opened("tooltip", say => <span>{say("Settings", "تنظیمات")}</span>, "sp-tip");
SPECIMENS.select.rest = () => <S>{say => <div className="sp-open sp-menu">{([["Frankfurt", "فرانکفورت"], ["Tokyo", "توکیو"], ["Toronto", "تورنتو"], ["São Paulo", "سائوپائولو"]] as const).map(([en, fa], index) => <span key={en} className="sp-item" data-active={index === 0 || undefined}>{say(en, fa)}{index === 0 && <><span className="sp-grow" /><IconCheck size={16} /></>}</span>)}</div>}</S>;
