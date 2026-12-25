import { useCrystalGlass } from "@virtari-packages/surface-crystal-glass/effect";
import { Fragment, lazy, Suspense, startTransition, useState, useEffect, useSyncExternalStore, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Toaster } from "@virtari-packages/react-toast";
import { Spinner } from "@virtari-packages/react-spinner";
/* Imported one by one: the index also exports the code viewer, which only docs pages need. */
import { SiteHeader } from "./components/SiteHeader";
import { Sidebar, MobileSidebar } from "./components/Sidebar";
import { SiteFooter } from "./site/SiteFooter";
import { NotFound, PageErrorBoundary, PageReady } from "./components/PageState";
import { SUPPORTED_LOCALES, isLocale, DEFAULT_LOCALE, type Locale } from "./i18n";
import { SiteThemeContext } from "./siteTheme";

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
  "theme-switch": lazy(() => import("./pages/ThemeSwitchPage").then((m) => ({ default: m.ThemeSwitchPage }))),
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
  "color-ring": lazy(() => import("./pages/ColorRingPage").then((m) => ({ default: m.ColorRingPage }))),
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
  "error-page": lazy(() => import("./pages/ErrorPagePage").then((m) => ({ default: m.ErrorPagePage }))),
  fieldset: lazy(() => import("./pages/FieldsetPage").then((m) => ({ default: m.FieldsetPage }))),
  stepper: lazy(() => import("./pages/StepperPage").then((m) => ({ default: m.StepperPage }))),
  charts: lazy(() => import("./pages/ChartsPage").then((m) => ({ default: m.ChartsPage }))),
  wave: lazy(() => import("./pages/WavePage").then((m) => ({ default: m.WavePage }))),
  shaders: lazy(() => import("./pages/ShadersPage").then((m) => ({ default: m.ShadersPage }))),
  timeline: lazy(() => import("./pages/TimelinePage").then((m) => ({ default: m.TimelinePage }))),
  "tag-input": lazy(() => import("./pages/TagInputPage").then((m) => ({ default: m.TagInputPage }))),
  carousel: lazy(() => import("./pages/CarouselPage").then((m) => ({ default: m.CarouselPage }))),
  flow: lazy(() => import("./pages/FlowPage").then((m) => ({ default: m.FlowPage }))),
};

const Layout = lazy(() => import("./components/Layout").then((m) => ({ default: m.Layout })));
const NOT_FOUND = "not-found";

/* Full-width pages that draw their own <main>, without the docs rail. */
const SITE_PAGES: Record<string, ComponentType<{ dark: boolean; radius?: string; surfaceStyle: SurfaceStyle; onSurfaceStyleChange: (style: SurfaceStyle) => void }>> = {
  home: lazy(() => import("./site/Landing").then((m) => ({ default: m.Landing }))),
  components: lazy(() => import("./site/ComponentsPage").then((m) => ({ default: m.ComponentsPage }))),
  [NOT_FOUND]: NotFound,
};

function resolvePage(id: string) {
  return Object.hasOwn(PAGES, id) || Object.hasOwn(SITE_PAGES, id) ? id : NOT_FOUND;
}

/* Hash format: #/[locale]/[page] — locale is optional; missing locale
   means default (en). Examples:
   - #/introduction       → { locale: "en", page: "introduction" }
   - #/fa/introduction    → { locale: "fa", page: "introduction" }
   - #/en/button          → { locale: "en", page: "button" } */
function parseHash(): { locale: Locale; page: string } {
  const raw = window.location.hash.replace(/^#\/?/, "").replace(/\/+$/, "");
  if (!raw) return { locale: DEFAULT_LOCALE, page: "home" };
  const [first, ...rest] = raw.split("/");
  if (isLocale(first)) {
    const page = rest.join("/");
    return {
      locale: first,
      page: page ? resolvePage(page) : "home",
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
    () => `${DEFAULT_LOCALE}|home`,
  );
}

/** How long the header has to itself when it changes shape. Building a page holds up everything that moves. */
const HEADER_LEAD = 280;

/** The header answers at once and the page follows: until the next page has loaded, the old one stays in place
    under a header that is already on its way to its new shape. `moved` is true after the first change of page. */
function useFollowingPage(next: string): [page: string, moved: boolean] {
  const [page, setPage] = useState(next);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (next === page) return;
    const reshapes = (next === "home") !== (page === "home");
    const still = document.documentElement.dataset.motion === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const timer = window.setTimeout(() => startTransition(() => { setPage(next); setMoved(true); }), reshapes && !still ? HEADER_LEAD : 0);
    return () => window.clearTimeout(timer);
  }, [next, page]);
  return [page, moved];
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

/** `auto` leaves the shape to the surface mode: each mode has its own. */
export type RadiusMode = "auto" | "sharp" | "soft" | "round" | "pill";
export type Direction = "ltr" | "rtl";
export type SurfaceStyle = "bordered" | "tonal" | "elevated" | "glass" | "liquid-glass";

const SETTINGS_KEY = "virtari.docs.settings";
const RADIUS_MODES: RadiusMode[] = ["auto", "sharp", "soft", "round", "pill"];

export type Settings = {
  dark: boolean;
  radius: RadiusMode;
  direction: Direction;
  locale: Locale;
  microInteractions: boolean;
  animations: boolean;
  surfaceStyle: SurfaceStyle;
};

const DEFAULT_SETTINGS: Settings = {
  dark: true,
  radius: "auto",
  direction: "ltr",
  locale: DEFAULT_LOCALE,
  microInteractions: true,
  animations: true,
  surfaceStyle: "tonal",
};

function readSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings> & { theme?: string };
    return {
      /* The older `dark: false` was saved for everyone who never chose a theme, so only `theme` counts. */
      dark: parsed.theme === "light" ? false : DEFAULT_SETTINGS.dark,
      surfaceStyle: ["bordered", "tonal", "elevated", "glass", "liquid-glass"].includes(parsed.surfaceStyle ?? "") ? parsed.surfaceStyle! : DEFAULT_SETTINGS.surfaceStyle,
      /* Settings saved before `animations` existed held "soft" for everyone who never chose a radius. */
      radius: RADIUS_MODES.includes(parsed.radius as RadiusMode) && !(parsed.radius === "soft" && parsed.animations === undefined)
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
      animations: typeof parsed.animations === "boolean" ? parsed.animations : DEFAULT_SETTINGS.animations,
      microInteractions:
        typeof parsed.microInteractions === "boolean"
          ? parsed.microInteractions
          : DEFAULT_SETTINGS.microInteractions,
    };
  } catch {
    return DEFAULT_SETTINGS;
  }
}

/** `start` wins over the saved settings: the look of the page the docs were opened from. */
export default function App({ start }: { start?: Partial<Settings> } = {}) {
  const { i18n, t } = useTranslation();
  /* Pure liquid glass, until the page asks for crystal. */
  useCrystalGlass({ mode: "liquid" });
  const saved = { ...readSettings(), ...start };
  const route = useHashRoute();
  const [hashLocale, headed] = route.split("|") as [Locale, string];
  const [activePage, moved] = useFollowingPage(headed);
  const [dark, setDark] = useState(() => saved.dark);
  const [radius, setRadius] = useState<RadiusMode>(() => saved.radius);
  const [surfaceStyle, setSurfaceStyle] = useState<SurfaceStyle>(() => saved.surfaceStyle);
  const [direction, setDirection] = useState<Direction>(() =>
    window.location.hash && hashLocale !== saved.locale ? defaultDirection(hashLocale) : saved.direction,
  );
  const [locale, setLocaleState] = useState<Locale>(() => (window.location.hash ? hashLocale : saved.locale));
  const [microInteractions, setMicroInteractions] = useState(() => saved.microInteractions);
  const [animations, setAnimations] = useState(() => saved.animations);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [readyPage, setReadyPage] = useState<string | null>(null);

  const SitePage = SITE_PAGES[activePage];
  const Page = PAGES[activePage] ?? Fragment;

  /* Localized meta — falls back to the id if a translation is missing. */
  const meta = {
    title: t(`pageMeta:${activePage}.title`, { defaultValue: activePage }),
    description: t(`pageMeta:${activePage}.description`, { defaultValue: "" }),
  };

  useEffect(() => {
    document.title = activePage === "home" ? "Virtari Design System" : `${meta.title} | Virtari Design System`;
  }, [activePage, meta.title]);

  /* A page opens at its top. Examples that select their first item on mount (the
     command palette) scroll it into view, so hold the top until the reader acts. */
  useEffect(() => {
    const toTop = () => window.scrollTo({ top: 0, behavior: "instant" });
    const hold = new AbortController();
    const release = () => hold.abort();
    toTop();
    window.addEventListener("scroll", toTop, { signal: hold.signal });
    for (const type of ["wheel", "touchstart", "pointerdown", "keydown"]) {
      window.addEventListener(type, release, { signal: hold.signal, passive: true });
    }
    const timer = window.setTimeout(release, 1500);
    return () => { window.clearTimeout(timer); release(); };
  }, [activePage]);

  /* First load: prime the hash from saved locale. */
  useEffect(() => {
    if (!window.location.hash) {
      /* Replace, so Back leaves the site instead of returning to an empty hash. */
      window.location.replace(hashFor(locale, "home"));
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
    document.querySelector('meta[name="theme-color"]')?.setAttribute("content", dark ? "#0a0a0a" : "#ffffff");
    root.setAttribute("data-surface-style", surfaceStyle);
    if (radius !== "auto") root.setAttribute("data-radius", radius);
    else root.removeAttribute("data-radius");
    root.setAttribute("dir", direction);
    root.setAttribute("lang", locale === "fa" ? "fa" : "en");
    if (microInteractions) root.removeAttribute("data-vds-no-micro");
    else root.setAttribute("data-vds-no-micro", "");
    if (animations) root.removeAttribute("data-motion");
    else root.setAttribute("data-motion", "none");
    try {
      window.localStorage.setItem(
        SETTINGS_KEY,
        JSON.stringify({ theme: dark ? "dark" : "light", radius, direction, locale, microInteractions, animations, surfaceStyle }),
      );
    } catch {
      /* storage disabled — ignore */
    }
  }, [dark, radius, direction, locale, microInteractions, animations, surfaceStyle]);

  function handleNavigate(page: string) {
    writeHash(locale, page);
    setSidebarOpen(false);
  }

  function handleLocaleChange(next: Locale) {
    setLocaleState(next);
    setDirection(defaultDirection(next));
    writeHash(next, headed);
  }

  const hrefFor = (page: string) => hashFor(locale, page);

  const settings = {
    dark, onToggleDark: setDark, radius, onRadiusChange: setRadius, surfaceStyle, onSurfaceStyleChange: setSurfaceStyle,
    direction, onDirectionChange: setDirection, locale, onLocaleChange: handleLocaleChange,
    microInteractions, onMicroInteractionsChange: setMicroInteractions,
    animations, onAnimationsChange: setAnimations,
  };

  return (
    <div
      data-theme={dark ? "dark" : "light"}
      data-surface-style={surfaceStyle}
      data-radius={radius !== "auto" ? radius : undefined}
      data-vds-drawer-wrapper
      data-page={activePage}
      data-moved={moved || undefined}
      className="docs-app"
    >
      <MobileSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} activePage={headed} hrefFor={hrefFor} />
      <SiteHeader {...settings} activePage={headed} hrefFor={hrefFor} onNavigate={handleNavigate} onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <PageErrorBoundary page={activePage}>
        {SitePage ? (
          <Suspense fallback={<main id="main" className="site-loading"><Spinner label={t("page.loading")} /></main>}>
            <SitePage dark={dark} radius={radius !== "auto" ? radius : undefined} surfaceStyle={surfaceStyle} onSurfaceStyleChange={setSurfaceStyle} />
          </Suspense>
        ) : (
          <Suspense fallback={<main id="main" className="site-loading"><Spinner label={t("page.loading")} /></main>}>
          <Layout
            {...settings}
            activePage={activePage}
            hrefFor={hrefFor}
            sidebar={<Sidebar activePage={activePage} hrefFor={hrefFor} />}
            contentReady={readyPage === activePage}
            title={meta.title}
            description={meta.description}
          >
            <Suspense fallback={<Spinner label={t("page.loading")} />}>
              <SiteThemeContext.Provider value={{ dark, setDark }}><Page /></SiteThemeContext.Provider>
              <PageReady page={activePage} onReady={setReadyPage} />
            </Suspense>
          </Layout>
          </Suspense>
        )}
      </PageErrorBoundary>
      <SiteFooter />
      {activePage !== "toast" && <Toaster />}
    </div>
  );
}

export { SUPPORTED_LOCALES };
