import { lazy, Suspense, useState, type ReactNode } from "react";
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
import { Chip, ChipLabel } from "@virtari-packages/react-chip";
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
import { IconArchive, IconBell, IconBold, IconCopy, IconFolder, IconHome, IconInbox, IconItalic, IconLayoutGrid, IconList, IconPencil, IconPlus, IconSearch, IconSettings, IconTrash, IconUnderline, IconUpload, IconUser } from "@virtari-packages/react-icons";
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
import { Spinner } from "@virtari-packages/react-spinner";
import { Stepper, StepperStep } from "@virtari-packages/react-stepper";
import { Switch } from "@virtari-packages/react-switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@virtari-packages/react-table";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@virtari-packages/react-tabs";
import { TagInput } from "@virtari-packages/react-tag-input";
import { Heading, Text } from "@virtari-packages/react-text";
import { TextareaField } from "@virtari-packages/react-textarea";
import { Timeline, TimelineConnector, TimelineContent, TimelineDescription, TimelineIndicator, TimelineItem, TimelineTitle } from "@virtari-packages/react-timeline";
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
};

const line = (children: ReactNode) => <div className="sp-line">{children}</div>;
const narrow = (children: ReactNode) => <div className="sp-narrow">{children}</div>;

function Tags() {
  const { say } = useSite();
  const [tags, setTags] = useState([say("design", "طراحی"), say("motion", "حرکت")]);
  return narrow(<TagInput aria-label={say("Topics", "موضوع‌ها")} value={tags} onChange={setTags} placeholder={say("Add a tag", "افزودن برچسب")} />);
}

function View() {
  const { say } = useSite();
  return (
    <SegmentedControl defaultValue="grid" aria-label={say("View", "نما")}>
      <SegmentedControlItem value="list" icon={<IconList size={16} />}>{say("List", "فهرست")}</SegmentedControlItem>
      <SegmentedControlItem value="grid" icon={<IconLayoutGrid size={16} />}>{say("Grid", "شبکه")}</SegmentedControlItem>
    </SegmentedControl>
  );
}

function Language() {
  const [locale, setLocale] = useState("fa");
  return narrow(<LanguagePicker value={locale} onChange={setLocale} preferredLocales={["en", "fa", "ar"]} />);
}

function S({ children }: { children: (say: (en: string, fa: string) => string) => ReactNode }) {
  const { say } = useSite();
  return <>{children(say)}</>;
}

const s = (render: (say: (en: string, fa: string) => string) => ReactNode, wide = false): Specimen => ({ render: () => <S>{render}</S>, wide });
/** An overlay as it looks once open, laid out in place for the gallery. */
const opened = (id: string, render: (say: (en: string, fa: string) => string) => ReactNode, className = "") => {
  SPECIMENS[id] = { ...SPECIMENS[id], rest: () => <div className={`sp-open ${className}`}><S>{render}</S></div> };
};
const stop = (event: { preventDefault: () => void }) => event.preventDefault();

export const SPECIMENS: Record<string, Specimen> = {
  button: s(say => line(<><Button>{say("Publish", "انتشار")}</Button><Button variant="soft">{say("Draft", "پیش‌نویس")}</Button><Button variant="outline" color="contrast">{say("Edit", "ویرایش")}</Button></>)),
  "button-group": s(say => <ButtonGroup variant="outline" color="contrast"><Button aria-label={say("Bold", "ضخیم")}><IconBold size={18} /></Button><Button aria-label={say("Italic", "مورب")}><IconItalic size={18} /></Button><Button aria-label={say("Underline", "زیرخط")}><IconUnderline size={18} /></Button></ButtonGroup>),
  form: s(say => narrow(<form className="sp-stack" onSubmit={stop}><InputField label={say("Email", "ایمیل")} type="email" placeholder="sara@example.com" /><Button type="submit" fullWidth>{say("Continue", "ادامه")}</Button></form>)),
  input: s(say => narrow(<InputField label={say("Project name", "نام پروژه")} defaultValue={say("Spring launch", "عرضهٔ بهار")} />)),
  "number-input": s(say => <div className="sp-number"><NumberInput aria-label={say("Guests", "مهمان‌ها")} defaultValue={4} min={1} max={20} /></div>),
  "otp-input": s(say => <OtpInput length={5} defaultValue="482" label={say("One-time code", "کد یک‌بارمصرف")} />),
  textarea: s(say => narrow(<TextareaField label={say("Message", "پیام")} rows={3} defaultValue={say("The new version is ready for you to try.", "نسخهٔ تازه آمادهٔ امتحان است.")} />)),
  editor: s(say => <Card className="sp-narrow"><CardContent><ButtonGroup size="sm" variant="ghost" color="contrast"><Button aria-label={say("Bold", "ضخیم")}><IconBold size={16} /></Button><Button aria-label={say("Italic", "مورب")}><IconItalic size={16} /></Button><Button aria-label={say("Underline", "زیرخط")}><IconUnderline size={16} /></Button></ButtonGroup><Separator /><Text as="p" size="3">{say("Write ", "بنویسید ")}<strong>{say("rich text", "متن غنی")}</strong>{say(" with tables, lists and commands.", " با جدول، فهرست و فرمان.")}</Text></CardContent></Card>),
  "yoopta-editor": s(say => <div className="sp-narrow sp-stack"><Heading level={3} size="5">{say("Meeting notes", "یادداشت جلسه")}</Heading><CheckboxField label={say("Share the draft", "اشتراک پیش‌نویس")} defaultChecked /><CheckboxField label={say("Book the room", "رزرو اتاق")} /></div>),
  code: { wide: true, render: () => <div className="sp-wide" dir="ltr"><Suspense fallback={null}><CodeBlock renderer="static" language="tsx" filename="App.tsx" code={'<Button color="primary">\n  Publish\n</Button>'} /></Suspense></div> },
  select: s(say => narrow(<Select defaultValue="fra"><SelectTrigger aria-label={say("Region", "منطقه")}><SelectValue /></SelectTrigger><SelectContent><SelectItem value="fra">{say("Frankfurt", "فرانکفورت")}</SelectItem><SelectItem value="tyo">{say("Tokyo", "توکیو")}</SelectItem><SelectItem value="yyz">{say("Toronto", "تورنتو")}</SelectItem></SelectContent></Select>)),
  checkbox: s(say => <div className="sp-stack"><CheckboxField label={say("Product updates", "به‌روزرسانی محصول")} defaultChecked /><CheckboxField label={say("Weekly summary", "خلاصهٔ هفتگی")} /></div>),
  "radio-group": s(say => <RadioGroup defaultValue="team" aria-label={say("Visibility", "نمایش برای")}><RadioField value="me" label={say("Only me", "فقط من")} /><RadioField value="team" label={say("My team", "تیم من")} /></RadioGroup>),
  "segmented-control": { render: () => <View /> },
  switch: s(say => line(<><Label htmlFor="sp-switch">{say("Notifications", "اعلان‌ها")}</Label><Switch id="sp-switch" size="lg" defaultChecked /></>)),
  toggle: s(say => line(<><Toggle defaultPressed aria-label={say("Bold", "ضخیم")}><IconBold size={18} /></Toggle><Toggle aria-label={say("Italic", "مورب")}><IconItalic size={18} /></Toggle><Toggle aria-label={say("Underline", "زیرخط")}><IconUnderline size={18} /></Toggle></>)),
  slider: s(say => narrow(<Slider aria-label={say("Price range", "بازهٔ قیمت")} defaultValue={[25, 70]} />)),
  "color-picker": s(say => <div className="sp-swatches" role="img" aria-label={say("Brand color steps", "پله‌های رنگ برند")}>{[3, 5, 7, 9, 10, 11].map(step => <i key={step} style={{ background: `var(--vds-color-primary-${step})` }} />)}</div>),
  "date-picker": s(say => <Calendar aria-label={say("Date", "تاریخ")} defaultValue={parseDate("2027-03-12")} />),
  "phone-input": s(say => narrow(<PhoneInput aria-label={say("Phone number", "شمارهٔ تلفن")} placeholder={say("Phone number", "شمارهٔ تلفن")} />)),
  "language-picker": { render: () => <Language /> },
  "file-upload": s(say => <div className="sp-drop"><IconUpload size={24} /><Text size="2">{say("Drop files or browse", "فایل را رها کنید یا انتخاب کنید")}</Text></div>),
  label: s(say => narrow(<InputField label={say("Workspace name", "نام فضای کار")} required description={say("Shown to everyone you invite.", "به همهٔ مهمان‌ها نشان داده می‌شود.")} />)),
  fieldset: s(say => <Fieldset><FieldsetLegend>{say("Delivery", "ارسال")}</FieldsetLegend><CheckboxField label={say("Leave at the door", "تحویل پشت در")} defaultChecked /></Fieldset>),
  "tag-input": { render: () => <Tags /> },
  avatar: { render: () => line(<><Avatar size="lg" fallback="SA" colorKey="sa" /><Avatar size="lg" fallback="MK" colorKey="mk" /><Avatar size="lg" fallback="LO" colorKey="lo" /></>) },
  badge: s(say => line(<><Badge color="success">{say("Live", "فعال")}</Badge><Badge color="warning">{say("In review", "در بررسی")}</Badge><Badge color="danger">{say("Failed", "ناموفق")}</Badge></>)),
  chip: s(say => line(<><Chip><ChipLabel>{say("Design", "طراحی")}</ChipLabel></Chip><Chip><ChipLabel>{say("Research", "پژوهش")}</ChipLabel></Chip><Chip><ChipLabel>{say("Code", "کد")}</ChipLabel></Chip></>)),
  flag: { render: () => line(<><FlagIr size="xl" /><FlagJp size="xl" /><FlagBr size="xl" /><FlagDe size="xl" /><FlagFr size="xl" /><FlagGb size="xl" /></>) },
  card: s(say => <Card className="sp-narrow"><CardHeader><CardTitle>{say("Team plan", "طرح تیمی")}</CardTitle><CardDescription>{say("Up to 12 people, billed monthly.", "تا ۱۲ نفر، پرداخت ماهانه.")}</CardDescription></CardHeader><CardFooter><Button size="sm">{say("Choose", "انتخاب")}</Button></CardFooter></Card>),
  heading: s(say => <Heading level={3} size="8">{say("Good morning", "صبح بخیر")}</Heading>),
  text: s(say => <div className="sp-narrow sp-stack"><Text as="p" size="4">{say("Body text for reading.", "متن اصلی برای خواندن.")}</Text><Text as="p" size="2" tone="muted">{say("Supporting text, one step quieter.", "متن کمکی، یک پله آرام‌تر.")}</Text></div>),
  separator: s(say => <div className="sp-narrow sp-stack"><Text>{say("Account", "حساب")}</Text><Separator /><Text>{say("Billing", "صورت‌حساب")}</Text></div>),
  kbd: { render: () => <div className="sp-line" dir="ltr"><Kbd>Ctrl</Kbd><Kbd>Shift</Kbd><Kbd>K</Kbd></div> },
  progress: s(say => narrow(<Progress value={64} aria-label={say("Upload", "بارگذاری")} />)),
  skeleton: { render: () => <div className="sp-line sp-narrow"><Skeleton circle width={44} height={44} /><div className="sp-stack sp-grow"><Skeleton width="80%" height={12} /><Skeleton width="55%" height={12} /></div></div> },
  spinner: s(say => line(<><Spinner label={say("Loading", "در حال بارگذاری")} /><Text tone="muted">{say("Saving changes", "در حال ذخیره")}</Text></>)),
  "empty-state": s(say => <EmptyState size="sm"><EmptyStateIcon><IconInbox /></EmptyStateIcon><EmptyStateTitle>{say("Nothing to review", "چیزی برای بررسی نیست")}</EmptyStateTitle><EmptyStateDescription>{say("New requests land here.", "درخواست‌های تازه اینجا می‌آیند.")}</EmptyStateDescription></EmptyState>),
  "error-page": s(say => <ErrorPage fill="region"><ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia><ErrorPageTitle level={2}>{say("Something broke", "مشکلی پیش آمد")}</ErrorPageTitle><ErrorPageDescription>{say("Your work is saved. Try again.", "کارتان ذخیره شده است. دوباره تلاش کنید.")}</ErrorPageDescription></ErrorPage>),
  dialog: s(say => <Dialog><DialogTrigger asChild><Button variant="soft">{say("Open dialog", "باز کردن دیالوگ")}</Button></DialogTrigger><DialogContent><DialogHeader><DialogTitle>{say("Rename project", "تغییر نام پروژه")}</DialogTitle><DialogDescription>{say("Everyone in the workspace sees the new name.", "همه نام تازه را می‌بینند.")}</DialogDescription></DialogHeader><DialogBody><InputField label={say("Name", "نام")} defaultValue={say("Spring launch", "عرضهٔ بهار")} /></DialogBody><DialogFooter><DialogClose asChild><Button>{say("Save", "ذخیره")}</Button></DialogClose></DialogFooter></DialogContent></Dialog>),
  drawer: s(say => <Drawer><DrawerTrigger asChild><Button variant="soft">{say("Open drawer", "باز کردن کشو")}</Button></DrawerTrigger><DrawerContent><DrawerHeader><DrawerTitle>{say("Filters", "فیلترها")}</DrawerTitle><DrawerDescription>{say("Drag down to close.", "برای بستن به پایین بکشید.")}</DrawerDescription></DrawerHeader><DrawerBody><CheckboxField label={say("Only my tasks", "فقط کارهای من")} defaultChecked /></DrawerBody></DrawerContent></Drawer>),
  "alert-dialog": s(say => <AlertDialog><AlertDialogTrigger asChild><Button variant="soft" color="danger">{say("Delete project", "حذف پروژه")}</Button></AlertDialogTrigger><AlertDialogContent><AlertDialogHeader><AlertDialogTitle>{say("Delete this project?", "این پروژه حذف شود؟")}</AlertDialogTitle><AlertDialogDescription>{say("Its files are removed for everyone.", "فایل‌های آن برای همه حذف می‌شود.")}</AlertDialogDescription></AlertDialogHeader><AlertDialogFooter><AlertDialogCancel>{say("Keep it", "بماند")}</AlertDialogCancel><AlertDialogAction>{say("Delete", "حذف")}</AlertDialogAction></AlertDialogFooter></AlertDialogContent></AlertDialog>),
  "dropdown-menu": s(say => <DropdownMenu><DropdownMenuTrigger asChild><Button variant="outline" color="contrast">{say("Options", "گزینه‌ها")}</Button></DropdownMenuTrigger><DropdownMenuContent><DropdownMenuItem><IconPencil size={16} />{say("Rename", "تغییر نام")}</DropdownMenuItem><DropdownMenuItem><IconCopy size={16} />{say("Duplicate", "ساخت نسخه")}</DropdownMenuItem><DropdownMenuItem><IconArchive size={16} />{say("Archive", "بایگانی")}</DropdownMenuItem><DropdownMenuSeparator /><DropdownMenuItem><IconTrash size={16} />{say("Delete", "حذف")}</DropdownMenuItem></DropdownMenuContent></DropdownMenu>),
  popover: s(say => <Popover><PopoverTrigger asChild><Button variant="outline" color="contrast">{say("Share", "اشتراک")}</Button></PopoverTrigger><PopoverContent><InputField label={say("Invite by email", "دعوت با ایمیل")} placeholder="sara@example.com" /></PopoverContent></Popover>),
  tooltip: s(say => <TooltipProvider><Tooltip><TooltipTrigger asChild><Button variant="outline" color="contrast" aria-label={say("Settings", "تنظیمات")}><IconSettings size={18} /></Button></TooltipTrigger><TooltipContent arrow>{say("Settings", "تنظیمات")}</TooltipContent></Tooltip></TooltipProvider>),
  toast: s(say => <Button variant="soft" onClick={() => toast.success(say("Link copied", "پیوند کپی شد"))}>{say("Copy link", "کپی پیوند")}</Button>),
  command: s(say => <Card className="sp-command"><Command.Root label={say("Commands", "فرمان‌ها")}><Command.Input placeholder={say("Search actions", "جست‌وجوی فرمان")} /><Command.List><Command.Item value="new" leftSection={<IconPlus size={16} />}>{say("New project", "پروژهٔ تازه")}</Command.Item><Command.Item value="find" leftSection={<IconSearch size={16} />}>{say("Find a file", "یافتن فایل")}</Command.Item></Command.List></Command.Root></Card>),
  header: s(say => <div className="sp-bar"><strong>Virtari</strong><span className="sp-grow" /><Button size="sm" variant="ghost" color="contrast">{say("Docs", "مستندات")}</Button><Button size="sm">{say("Sign in", "ورود")}</Button></div>, true),
  nav: s(say => <Nav aria-label={say("Sample", "نمونه")} variant="filled" currentPath="#files"><NavList><NavItem href="#home" label={say("Home", "خانه")} onClick={stop} /><NavItem href="#files" label={say("Files", "فایل‌ها")} onClick={stop} /><NavItem href="#people" label={say("People", "افراد")} onClick={stop} /></NavList></Nav>),
  "bottom-nav": s(say => <div className="sp-phone"><BottomNav position="static" currentPath="#home" aria-label={say("Sample", "نمونه")}><BottomNavItem href="#home" icon={<IconHome size={22} />} label={say("Home", "خانه")} onClick={stop} /><BottomNavFab icon={<IconPlus size={24} />} label={say("Add", "افزودن")} /><BottomNavItem href="#you" icon={<IconUser size={22} />} label={say("You", "شما")} onClick={stop} /></BottomNav></div>),
  sidebar: s(say => <div className="sp-side"><Nav aria-label={say("Sample", "نمونه")} orientation="vertical" variant="filled" currentPath="#inbox"><NavList><NavItem href="#inbox" icon={<IconInbox size={18} />} label={say("Inbox", "صندوق")} onClick={stop} /><NavItem href="#files" icon={<IconFolder size={18} />} label={say("Files", "فایل‌ها")} onClick={stop} /><NavItem href="#alerts" icon={<IconBell size={18} />} label={say("Alerts", "هشدارها")} onClick={stop} /></NavList></Nav></div>),
  breadcrumb: s(say => <Breadcrumb><BreadcrumbList><BreadcrumbItem><BreadcrumbHome href="#" onClick={stop} /></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbLink href="#" onClick={stop}>{say("Projects", "پروژه‌ها")}</BreadcrumbLink></BreadcrumbItem><BreadcrumbSeparator /><BreadcrumbItem><BreadcrumbPage>{say("Launch", "عرضه")}</BreadcrumbPage></BreadcrumbItem></BreadcrumbList></Breadcrumb>),
  tabs: s(say => <Tabs defaultValue="design" className="sp-narrow"><TabsList><TabsTrigger value="design">{say("Design", "طراحی")}</TabsTrigger><TabsTrigger value="code">{say("Code", "کد")}</TabsTrigger><TabsTrigger value="test">{say("Test", "آزمایش")}</TabsTrigger></TabsList><TabsContent value="design"><Text tone="muted">{say("Three frames, updated today.", "سه قاب، به‌روز امروز.")}</Text></TabsContent><TabsContent value="code"><Text tone="muted">{say("Two open changes.", "دو تغییر باز.")}</Text></TabsContent><TabsContent value="test"><Text tone="muted">{say("All checks passed.", "همه بررسی‌ها موفق بود.")}</Text></TabsContent></Tabs>),
  accordion: s(say => <Accordion type="single" collapsible defaultValue="a" className="sp-narrow"><AccordionItem value="a"><AccordionTrigger>{say("Can I change plans?", "می‌توانم طرح را عوض کنم؟")}</AccordionTrigger><AccordionContent>{say("Yes, at any time.", "بله، هر زمان.")}</AccordionContent></AccordionItem><AccordionItem value="b"><AccordionTrigger>{say("Is there a trial?", "دورهٔ آزمایشی دارد؟")}</AccordionTrigger><AccordionContent>{say("Fourteen days.", "چهارده روز.")}</AccordionContent></AccordionItem></Accordion>),
  collapsible: s(say => <Collapsible defaultOpen className="sp-stack sp-narrow"><CollapsibleTrigger asChild><Button variant="soft" color="contrast">{say("Order details", "جزئیات سفارش")}</Button></CollapsibleTrigger><CollapsibleContent><Text tone="muted">{say("Two items, arriving Monday.", "دو کالا، تحویل دوشنبه.")}</Text></CollapsibleContent></Collapsible>),
  "scroll-area": s(say => <ScrollArea className="sp-scroll" type="always" viewportProps={{ "aria-label": say("Cities", "شهرها"), role: "region" }}><div className="sp-stack">{[["Tehran", "تهران"], ["Toronto", "تورنتو"], ["Tokyo", "توکیو"], ["Berlin", "برلین"], ["Lisbon", "لیسبون"], ["Oslo", "اسلو"]].map(([en, fa]) => <Text key={en}>{say(en, fa)}</Text>)}</div></ScrollArea>),
  stepper: s(say => <div className="sp-wide"><Stepper activeStep={1} size="sm" aria-label={say("Order", "سفارش")}><StepperStep label={say("Cart", "سبد")} /><StepperStep label={say("Address", "نشانی")} /><StepperStep label={say("Pay", "پرداخت")} /></Stepper></div>, true),
  timeline: s(say => <Timeline size="sm"><TimelineItem status="complete"><TimelineIndicator /><TimelineConnector /><TimelineContent><TimelineTitle>{say("Packed", "بسته‌بندی")}</TimelineTitle><TimelineDescription>{say("Monday", "دوشنبه")}</TimelineDescription></TimelineContent></TimelineItem><TimelineItem status="active"><TimelineIndicator /><TimelineContent><TimelineTitle>{say("On its way", "در راه")}</TimelineTitle><TimelineDescription>{say("Today", "امروز")}</TimelineDescription></TimelineContent></TimelineItem></Timeline>),
  flow: s(say => <div className="sp-line sp-flow"><Card size="sm"><CardContent>{say("Request", "درخواست")}</CardContent></Card><i /><Card size="sm"><CardContent>{say("Approve", "تأیید")}</CardContent></Card></div>),
  carousel: { render: () => <div className="sp-slides">{[9, 10, 11].map(step => <i key={step} style={{ background: `var(--vds-color-primary-${step})` }} />)}</div> },
  charts: { wide: true, render: () => <div className="sp-wide sp-chart"><Suspense fallback={null}><ChartSpecimen /></Suspense></div> },
  shaders: { wide: true, render: () => <div className="sp-wide"><Suspense fallback={null}><ShaderSpecimen /></Suspense></div> },
  table: s(say => <div className="sp-wide"><Table><TableHeader><TableRow><TableHead>{say("Project", "پروژه")}</TableHead><TableHead>{say("Status", "وضعیت")}</TableHead><TableHead>{say("Owner", "مسئول")}</TableHead></TableRow></TableHeader><TableBody><TableRow><TableCell>{say("Website", "وب‌سایت")}</TableCell><TableCell><Badge color="success">{say("Live", "فعال")}</Badge></TableCell><TableCell>Sara</TableCell></TableRow><TableRow><TableCell>{say("Mobile app", "اپ موبایل")}</TableCell><TableCell><Badge color="warning">{say("In review", "در بررسی")}</Badge></TableCell><TableCell>Milan</TableCell></TableRow></TableBody></Table></div>, true),
  pagination: s(say => line(<ButtonGroup variant="outline" color="contrast"><Button>{say("1", "۱")}</Button><Button color="primary" variant="solid">{say("2", "۲")}</Button><Button>{say("3", "۳")}</Button></ButtonGroup>)),
};

/* These share a specimen: the page shows a fuller version of the same component. */
SPECIMENS["data-table"] = SPECIMENS.table;

opened("dialog", say => <><strong>{say("Rename project", "تغییر نام پروژه")}</strong><span>{say("Everyone sees the new name.", "همه نام تازه را می‌بینند.")}</span><div className="sp-end"><Button size="sm" variant="ghost" color="contrast">{say("Cancel", "انصراف")}</Button><Button size="sm">{say("Save", "ذخیره")}</Button></div></>);
opened("alert-dialog", say => <><strong>{say("Delete this project?", "این پروژه حذف شود؟")}</strong><span>{say("Its files go with it.", "فایل‌هایش هم حذف می‌شود.")}</span><div className="sp-end"><Button size="sm" variant="ghost" color="contrast">{say("Keep it", "بماند")}</Button><Button size="sm" color="danger">{say("Delete", "حذف")}</Button></div></>);
opened("drawer", say => <><i className="sp-handle" /><strong>{say("Filters", "فیلترها")}</strong><CheckboxField label={say("Only my tasks", "فقط کارهای من")} defaultChecked /><CheckboxField label={say("Due this week", "مهلت این هفته")} /></>, "sp-sheet");
opened("popover", say => <><InputField label={say("Invite by email", "دعوت با ایمیل")} placeholder="sara@example.com" /><Button size="sm">{say("Send", "ارسال")}</Button></>);
opened("dropdown-menu", say => <>{([[IconPencil, "Rename", "تغییر نام"], [IconCopy, "Duplicate", "ساخت نسخه"], [IconArchive, "Archive", "بایگانی"], [IconTrash, "Delete", "حذف"]] as const).map(([Icon, en, fa], index) => <span key={en} className="sp-item" data-active={index === 1 || undefined}><Icon size={16} />{say(en, fa)}</span>)}</>, "sp-menu");
opened("command", say => <><span className="sp-item sp-query"><IconSearch size={16} />{say("Search actions", "جست‌وجوی فرمان")}</span><span className="sp-item" data-active><IconPlus size={16} />{say("New project", "پروژهٔ تازه")}</span><span className="sp-item"><IconFolder size={16} />{say("Find a file", "یافتن فایل")}</span><span className="sp-item"><IconSettings size={16} />{say("Settings", "تنظیمات")}</span></>, "sp-menu");
opened("toast", say => <><IconCopy size={18} /><strong>{say("Link copied", "پیوند کپی شد")}</strong><Button size="sm" variant="ghost">{say("Undo", "بازگردانی")}</Button></>, "sp-toast");
SPECIMENS.tooltip.rest = () => <S>{say => <div className="sp-tip"><span>{say("Settings", "تنظیمات")}</span><Button variant="outline" color="contrast" aria-label={say("Settings", "تنظیمات")}><IconSettings size={18} /></Button></div>}</S>;
