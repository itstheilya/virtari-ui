import { lazy, Suspense, useState, useEffect, useSyncExternalStore, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Toaster } from "@virtari-packages/react-toast";
import { Spinner } from "@virtari-packages/react-spinner";
import { Sidebar, MobileSidebar, Layout } from "./components";
import { NotFound, PageErrorBoundary, PageReady } from "./components/PageState";
import { SUPPORTED_LOCALES, isLocale, DEFAULT_LOCALE, type Locale } from "./i18n";

/* Each page is its own chunk: the icon manifest, editors and token catalog
   are only downloaded by the pages that show them. */
const PAGES: Record<string, ComponentType> = {
  introduction: lazy(() => import("./pages/IntroductionPage").then((m) => ({ default: m.IntroductionPage }))),
  installation: lazy(() => import("./pages/SourceInstallationPage").then((m) => ({ default: m.SourceInstallationPage }))),
  guidelines: lazy(() => import("./pages/DesignGuidelinesPage").then((m) => ({ default: m.DesignGuidelinesPage }))),
  brand: lazy(() => import("./pages/BrandingPage").then((m) => ({ default: m.BrandingPage }))),
  sizing: lazy(() => import("./pages/SizingPage").then((m) => ({ default: m.SizingPage }))),
  colors: lazy(() => import("./pages/ColorsPage").then((m) => ({ default: m.ColorsPage }))),
  "gray-shade-maker": lazy(() => import("./pages/GrayShadeMakerPage").then((m) => ({ default: m.GrayShadeMakerPage }))),
  "color-generator": lazy(() => import("./pages/ColorGeneratorPage").then((m) => ({ default: m.ColorGeneratorPage }))),
  typography: lazy(() => import("./pages/TypographyPage").then((m) => ({ default: m.TypographyPage }))),
  button: lazy(() => import("./pages/ButtonPage").then((m) => ({ default: m.ButtonPage }))),
  "button-group": lazy(() => import("./pages/ButtonGroupPage").then((m) => ({ default: m.ButtonGroupPage }))),
  badge: lazy(() => import("./pages/BadgePage").then((m) => ({ default: m.BadgePage }))),
  input: lazy(() => import("./pages/InputPage").then((m) => ({ default: m.InputPage }))),
  "number-input": lazy(() => import("./pages/NumberInputPage").then((m) => ({ default: m.NumberInputPage }))),
  "otp-input": lazy(() => import("./pages/OtpInputPage").then((m) => ({ default: m.OtpInputPage }))),
  textarea: lazy(() => import("./pages/TextareaPage").then((m) => ({ default: m.TextareaPage }))),
  editor: lazy(() => import("./pages/EditorPage").then((m) => ({ default: m.EditorPage }))),
  "yoopta-editor": lazy(() => import("./pages/YooptaEditorPage").then((m) => ({ default: m.YooptaEditorPage }))),
  select: lazy(() => import("./pages/SelectPage").then((m) => ({ default: m.SelectPage }))),
  checkbox: lazy(() => import("./pages/CheckboxPage").then((m) => ({ default: m.CheckboxPage }))),
  "radio-group": lazy(() => import("./pages/RadioGroupPage").then((m) => ({ default: m.RadioGroupPage }))),
  "segmented-control": lazy(() => import("./pages/SegmentedControlPage").then((m) => ({ default: m.SegmentedControlPage }))),
  switch: lazy(() => import("./pages/SwitchPage").then((m) => ({ default: m.SwitchPage }))),
  toggle: lazy(() => import("./pages/TogglePage").then((m) => ({ default: m.TogglePage }))),
  slider: lazy(() => import("./pages/SliderPage").then((m) => ({ default: m.SliderPage }))),
  label: lazy(() => import("./pages/LabelPage").then((m) => ({ default: m.LabelPage }))),
  separator: lazy(() => import("./pages/SeparatorPage").then((m) => ({ default: m.SeparatorPage }))),
  avatar: lazy(() => import("./pages/AvatarPage").then((m) => ({ default: m.AvatarPage }))),
  tabs: lazy(() => import("./pages/TabsPage").then((m) => ({ default: m.TabsPage }))),
  dialog: lazy(() => import("./pages/DialogPage").then((m) => ({ default: m.DialogPage }))),
  drawer: lazy(() => import("./pages/DrawerPage").then((m) => ({ default: m.DrawerPage }))),
  "alert-dialog": lazy(() => import("./pages/AlertDialogPage").then((m) => ({ default: m.AlertDialogPage }))),
  "dropdown-menu": lazy(() => import("./pages/DropdownMenuPage").then((m) => ({ default: m.DropdownMenuPage }))),
  popover: lazy(() => import("./pages/PopoverPage").then((m) => ({ default: m.PopoverPage }))),
  tooltip: lazy(() => import("./pages/TooltipPage").then((m) => ({ default: m.TooltipPage }))),
  toast: lazy(() => import("./pages/ToastPage").then((m) => ({ default: m.ToastPage }))),
  progress: lazy(() => import("./pages/ProgressPage").then((m) => ({ default: m.ProgressPage }))),
  accordion: lazy(() => import("./pages/AccordionPage").then((m) => ({ default: m.AccordionPage }))),
  collapsible: lazy(() => import("./pages/CollapsiblePage").then((m) => ({ default: m.CollapsiblePage }))),
  "scroll-area": lazy(() => import("./pages/ScrollAreaPage").then((m) => ({ default: m.ScrollAreaPage }))),
  card: lazy(() => import("./pages/CardPage").then((m) => ({ default: m.CardPage }))),
  skeleton: lazy(() => import("./pages/SkeletonPage").then((m) => ({ default: m.SkeletonPage }))),
  spinner: lazy(() => import("./pages/SpinnerPage").then((m) => ({ default: m.SpinnerPage }))),
  kbd: lazy(() => import("./pages/KbdPage").then((m) => ({ default: m.KbdPage }))),
  chip: lazy(() => import("./pages/ChipPage").then((m) => ({ default: m.ChipPage }))),
  code: lazy(() => import("./pages/CodePage").then((m) => ({ default: m.CodePage }))),
  "color-picker": lazy(() => import("./pages/ColorPickerPage").then((m) => ({ default: m.ColorPickerPage }))),
  composition: lazy(() => import("./pages/CompositionPage").then((m) => ({ default: m.CompositionPage }))),
  layout: lazy(() => import("./pages/LayoutPage").then((m) => ({ default: m.LayoutPage }))),
  header: lazy(() => import("./pages/HeaderPage").then((m) => ({ default: m.HeaderPage }))),
  nav: lazy(() => import("./pages/NavPage").then((m) => ({ default: m.NavPage }))),
  sidebar: lazy(() => import("./pages/SidebarPage").then((m) => ({ default: m.SidebarPage }))),
  breadcrumb: lazy(() => import("./pages/BreadcrumbPage").then((m) => ({ default: m.BreadcrumbPage }))),
  "date-picker": lazy(() => import("./pages/DatePickerPage").then((m) => ({ default: m.DatePickerPage }))),
  "data-table": lazy(() => import("./pages/DataTablePage").then((m) => ({ default: m.DataTablePage }))),
  "data-table-users": lazy(() => import("./pages/DataTableUsersPage").then((m) => ({ default: m.DataTableUsersPage }))),
  "data-table-products": lazy(() => import("./pages/DataTableProductsPage").then((m) => ({ default: m.DataTableProductsPage }))),
  "data-table-orders": lazy(() => import("./pages/DataTableOrdersPage").then((m) => ({ default: m.DataTableOrdersPage }))),
  table: lazy(() => import("./pages/TablePage").then((m) => ({ default: m.TablePage }))),
  utilities: lazy(() => import("./pages/UtilitiesPage").then((m) => ({ default: m.UtilitiesPage }))),
  "tokens-reference": lazy(() => import("./pages/TokensReferencePage").then((m) => ({ default: m.TokensReferencePage }))),
  "ai-integration": lazy(() => import("./pages/AiIntegrationPage").then((m) => ({ default: m.AiIntegrationPage }))),
  rtl: lazy(() => import("./pages/RTLPage").then((m) => ({ default: m.RTLPage }))),
  icons: lazy(() => import("./pages/IconsPage").then((m) => ({ default: m.IconsPage }))),
  heading: lazy(() => import("./pages/HeadingPage").then((m) => ({ default: m.HeadingPage }))),
  text: lazy(() => import("./pages/TextPage").then((m) => ({ default: m.TextPage }))),
  flag: lazy(() => import("./pages/FlagPage").then((m) => ({ default: m.FlagPage }))),
  "phone-input": lazy(() => import("./pages/PhoneInputPage").then((m) => ({ default: m.PhoneInputPage }))),
  "language-picker": lazy(() => import("./pages/LanguagePickerPage").then((m) => ({ default: m.LanguagePickerPage }))),
  "bottom-nav": lazy(() => import("./pages/BottomNavPage").then((m) => ({ default: m.BottomNavPage }))),
  pagination: lazy(() => import("./pages/PaginationPage").then((m) => ({ default: m.PaginationPage }))),
  form: lazy(() => import("./pages/FormPage").then((m) => ({ default: m.FormPage }))),
  "file-upload": lazy(() => import("./pages/FileUploadPage").then((m) => ({ default: m.FileUploadPage }))),
  command: lazy(() => import("./pages/CommandPage").then((m) => ({ default: m.CommandPage }))),
  "empty-state": lazy(() => import("./pages/EmptyStatePage").then((m) => ({ default: m.EmptyStatePage }))),
  fieldset: lazy(() => import("./pages/FieldsetPage").then((m) => ({ default: m.FieldsetPage }))),
  stepper: lazy(() => import("./pages/StepperPage").then((m) => ({ default: m.StepperPage }))),
  charts: lazy(() => import("./pages/ChartsPage").then((m) => ({ default: m.ChartsPage }))),
  timeline: lazy(() => import("./pages/TimelinePage").then((m) => ({ default: m.TimelinePage }))),
  "tag-input": lazy(() => import("./pages/TagInputPage").then((m) => ({ default: m.TagInputPage }))),
  carousel: lazy(() => import("./pages/CarouselPage").then((m) => ({ default: m.CarouselPage }))),
  flow: lazy(() => import("./pages/FlowPage").then((m) => ({ default: m.FlowPage }))),
};

const NOT_FOUND = "not-found";

function resolvePage(id: string) {
  return Object.hasOwn(PAGES, id) ? id : NOT_FOUND;
}

/* Hash format: #/[locale]/[page] — locale is optional; missing locale
   means default (en). Examples:
   - #/introduction       → { locale: "en", page: "introduction" }
   - #/fa/introduction    → { locale: "fa", page: "introduction" }
   - #/en/button          → { locale: "en", page: "button" } */
function parseHash(): { locale: Locale; page: string } {
  const raw = window.location.hash.replace(/^#\/?/, "").replace(/\/+$/, "");
  if (!raw) return { locale: DEFAULT_LOCALE, page: "introduction" };
  const [first, ...rest] = raw.split("/");
  if (isLocale(first)) {
    const page = rest.join("/");
    return {
      locale: first,
      page: page ? resolvePage(page) : "introduction",
    };
  }
  return {
    locale: DEFAULT_LOCALE,
    page: resolvePage(first),
  };
}

function useHashRoute() {
  return useSyncExternalStore(
    (callback) => {
      window.addEventListener("hashchange", callback);
      return () => window.removeEventListener("hashchange", callback);
    },
    () => {
      const { locale, page } = parseHash();
      return `${locale}|${page}`;
    },
    () => `${DEFAULT_LOCALE}|introduction`,
  );
}

/* fa defaults to rtl, en to ltr — users can still override direction. */
function defaultDirection(locale: Locale): Direction {
  return locale === "fa" ? "rtl" : "ltr";
}

function hashFor(locale: Locale, page: string) {
  /* `en` stays un-prefixed so existing links keep working; `fa` is always
     prefixed so the URL unambiguously reflects the locale. */
  return locale === DEFAULT_LOCALE ? `#/${page}` : `#/${locale}/${page}`;
}

function writeHash(locale: Locale, page: string) {
  const next = hashFor(locale, page);
  if (window.location.hash !== next) window.location.hash = next;
}

export type RadiusMode = "sharp" | "soft" | "round" | "pill";
export type Direction = "ltr" | "rtl";
export type SurfaceStyle = "bordered" | "tonal" | "elevated" | "glass";

const SETTINGS_KEY = "virtari.docs.settings";
const RADIUS_MODES: RadiusMode[] = ["sharp", "soft", "round", "pill"];

type Settings = {
  dark: boolean;
  radius: RadiusMode;
  direction: Direction;
  locale: Locale;
  microInteractions: boolean;
  surfaceStyle: SurfaceStyle;
};

const DEFAULT_SETTINGS: Settings = {
  dark: true,
  radius: "soft",
  direction: "ltr",
  locale: DEFAULT_LOCALE,
  microInteractions: true,
  surfaceStyle: "tonal",
};

function readSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings>;
    return {
      dark: typeof parsed.dark === "boolean" ? parsed.dark : DEFAULT_SETTINGS.dark,
      surfaceStyle: ["bordered", "tonal", "elevated", "glass"].includes(parsed.surfaceStyle ?? "") ? parsed.surfaceStyle! : DEFAULT_SETTINGS.surfaceStyle,
      radius: RADIUS_MODES.includes(parsed.radius as RadiusMode)
        ? (parsed.radius as RadiusMode)
        : DEFAULT_SETTINGS.radius,
      direction:
        parsed.direction === "ltr" || parsed.direction === "rtl"
          ? parsed.direction
          : DEFAULT_SETTINGS.direction,
      locale:
        typeof parsed.locale === "string" && isLocale(parsed.locale)
          ? parsed.locale
          : DEFAULT_SETTINGS.locale,
      microInteractions:
        typeof parsed.microInteractions === "boolean"
          ? parsed.microInteractions
          : DEFAULT_SETTINGS.microInteractions,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

export default function App() {
  const { i18n, t } = useTranslation();
  const saved = readSettings();
  const route = useHashRoute();
  const [hashLocale, activePage] = route.split("|") as [Locale, string];
  const [dark, setDark] = useState(() => saved.dark);
  const [radius, setRadius] = useState<RadiusMode>(() => saved.radius);
  const [surfaceStyle, setSurfaceStyle] = useState<SurfaceStyle>(() => saved.surfaceStyle);
  const [direction, setDirection] = useState<Direction>(() =>
    window.location.hash && hashLocale !== saved.locale ? defaultDirection(hashLocale) : saved.direction,
  );
  const [locale, setLocaleState] = useState<Locale>(() => (window.location.hash ? hashLocale : saved.locale));
  const [microInteractions, setMicroInteractions] = useState(() => saved.microInteractions);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [readyPage, setReadyPage] = useState<string | null>(null);

  const Page = activePage === NOT_FOUND ? NotFound : PAGES[activePage];

  /* Localized meta — falls back to the id if a translation is missing. */
  const meta = {
    title: t(`pageMeta:${activePage}.title`, { defaultValue: activePage }),
    description: t(`pageMeta:${activePage}.description`, { defaultValue: "" }),
  };

  /* First load: prime the hash from saved locale. */
  useEffect(() => {
    if (!window.location.hash) {
      /* Replace, so Back leaves the site instead of returning to an empty hash. */
      window.location.replace(hashFor(locale, "introduction"));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  /* Keep the hash locale and the state locale in sync. Hash is source of
     truth for navigation (deep links), state is source of truth for the
     switcher UI. When either side changes, reconcile. The live hash is read
     because the route snapshot only catches up on the hashchange event. */
  useEffect(() => {
    const next = parseHash().locale;
    if (next === locale) return;
    setLocaleState(next);
    setDirection(defaultDirection(next));
  }, [hashLocale, locale]);

  /* Switch i18next language + set dir and lang attributes.
     Persian is RTL by default, English is LTR. The user can still flip
     direction independently via settings (useful for testing). */
  useEffect(() => {
    void i18n.changeLanguage(locale);
  }, [locale, i18n]);

  useEffect(() => {
    const root = document.documentElement;
    root.setAttribute("data-theme", dark ? "dark" : "light");
    root.setAttribute("data-surface-style", surfaceStyle);
    if (radius !== "soft") root.setAttribute("data-radius", radius);
    else root.removeAttribute("data-radius");
    root.setAttribute("dir", direction);
    root.setAttribute("lang", locale === "fa" ? "fa" : "en");
    if (microInteractions) root.removeAttribute("data-vds-no-micro");
    else root.setAttribute("data-vds-no-micro", "");
    try {
      window.localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ dark, radius, direction, locale, microInteractions, surfaceStyle }),
      );
    } catch {
      /* storage disabled — ignore */
    }
  }, [dark, radius, direction, locale, microInteractions, surfaceStyle]);

  function handleNavigate(page: string) {
    writeHash(locale, page);
    setSidebarOpen(false);
  }

  function handleLocaleChange(next: Locale) {
    setLocaleState(next);
    setDirection(defaultDirection(next));
    writeHash(next, activePage);
  }

  const hrefFor = (page: string) => hashFor(locale, page);

  return (
    <div
      data-theme={dark ? "dark" : "light"}
      data-surface-style={surfaceStyle}
      data-radius={radius !== "soft" ? radius : undefined}
      data-vds-drawer-wrapper
      className="docs-app"
    >
      <MobileSidebar
        open={sidebarOpen}
        onOpenChange={setSidebarOpen}
        activePage={activePage}
        onNavigate={handleNavigate}
        hrefFor={hrefFor}
      />
      <Layout
        activePage={activePage}
        hrefFor={hrefFor}
        onNavigate={handleNavigate}
        sidebar={<Sidebar activePage={activePage} onNavigate={handleNavigate} hrefFor={hrefFor} />}
        dark={dark}
        onToggleDark={setDark}
        radius={radius}
        surfaceStyle={surfaceStyle}
        onSurfaceStyleChange={setSurfaceStyle}
        onRadiusChange={setRadius}
        direction={direction}
        onDirectionChange={setDirection}
        locale={locale}
        onLocaleChange={handleLocaleChange}
        microInteractions={microInteractions}
        onMicroInteractionsChange={setMicroInteractions}
        contentReady={readyPage === activePage}
        title={meta.title}
        description={meta.description}
        onToggleSidebar={() => setSidebarOpen((v) => !v)}
      >
        <PageErrorBoundary>
          <Suspense fallback={<Spinner label={t("page.loading")} />}>
            <Page />
            <PageReady page={activePage} onReady={setReadyPage} />
          </Suspense>
        </PageErrorBoundary>
      </Layout>
      <Toaster />
    </div>
  );
}

export { SUPPORTED_LOCALES };
