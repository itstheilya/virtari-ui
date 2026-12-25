import { useCrystalGlass } from "@virtari-packages/surface-crystal-glass/effect";
import { Fragment, lazy, Suspense, startTransition, useState, useEffect, useSyncExternalStore, type ComponentType } from "react";
import { useTranslation } from "react-i18next";
import { Toaster } from "@virtari-packages/react-toast";
/* Imported one by one: the index also exports the code viewer, which only docs pages need. */
import { SiteHeader } from "./components/SiteHeader";
import { Sidebar, MobileSidebar } from "./components/Sidebar";
import { GLASS } from "./site/surfaces";
import { KeepLight } from "./site/KeepLight";
import { Arrived } from "./components/Arrived";
import { PageSkeleton } from "./components/PageSkeleton";
import { isComponentPage } from "./site/catalog";
import { NATIVE_ONLY, isPlatform, preloadNative, type Platform } from "./site/platform";
import { SiteFooter } from "./site/SiteFooter";
import { NotFound, PageErrorBoundary } from "./components/PageState";
import { SUPPORTED_LOCALES, isLocale, DEFAULT_LOCALE, type Locale } from "./i18n";
import { SiteThemeContext } from "./siteTheme";

/** A lazy page whose code can be fetched ahead of the click that opens it. */
function page<T extends ComponentType<any>>(load: () => Promise<{ default: T }>) {
  return Object.assign(lazy(load), { load });
}
type Loaded = { load?: () => Promise<unknown> };

/* Each page is its own chunk: the icon manifest, editors and token catalog
   are only downloaded by the pages that show them. */
const PAGES: Record<string, ComponentType & Loaded> = {
  introduction: page(() => import("./pages/IntroductionPage").then((m) => ({ default: m.IntroductionPage }))),
  installation: page(() => import("./pages/SourceInstallationPage").then((m) => ({ default: m.SourceInstallationPage }))),
  guidelines: page(() => import("./pages/DesignGuidelinesPage").then((m) => ({ default: m.DesignGuidelinesPage }))),
  brand: page(() => import("./pages/BrandingPage").then((m) => ({ default: m.BrandingPage }))),
  sizing: page(() => import("./pages/SizingPage").then((m) => ({ default: m.SizingPage }))),
  colors: page(() => import("./pages/ColorsPage").then((m) => ({ default: m.ColorsPage }))),
  "gray-shade-maker": page(() => import("./pages/GrayShadeMakerPage").then((m) => ({ default: m.GrayShadeMakerPage }))),
  "color-generator": page(() => import("./pages/ColorGeneratorPage").then((m) => ({ default: m.ColorGeneratorPage }))),
  typography: page(() => import("./pages/TypographyPage").then((m) => ({ default: m.TypographyPage }))),
  button: page(() => import("./pages/ButtonPage").then((m) => ({ default: m.ButtonPage }))),
  "button-group": page(() => import("./pages/ButtonGroupPage").then((m) => ({ default: m.ButtonGroupPage }))),
  badge: page(() => import("./pages/BadgePage").then((m) => ({ default: m.BadgePage }))),
  input: page(() => import("./pages/InputPage").then((m) => ({ default: m.InputPage }))),
  "number-input": page(() => import("./pages/NumberInputPage").then((m) => ({ default: m.NumberInputPage }))),
  "otp-input": page(() => import("./pages/OtpInputPage").then((m) => ({ default: m.OtpInputPage }))),
  textarea: page(() => import("./pages/TextareaPage").then((m) => ({ default: m.TextareaPage }))),
  editor: page(() => import("./pages/EditorPage").then((m) => ({ default: m.EditorPage }))),
  select: page(() => import("./pages/SelectPage").then((m) => ({ default: m.SelectPage }))),
  checkbox: page(() => import("./pages/CheckboxPage").then((m) => ({ default: m.CheckboxPage }))),
  "radio-group": page(() => import("./pages/RadioGroupPage").then((m) => ({ default: m.RadioGroupPage }))),
  "segmented-control": page(() => import("./pages/SegmentedControlPage").then((m) => ({ default: m.SegmentedControlPage }))),
  "theme-switch": page(() => import("./pages/ThemeSwitchPage").then((m) => ({ default: m.ThemeSwitchPage }))),
  switch: page(() => import("./pages/SwitchPage").then((m) => ({ default: m.SwitchPage }))),
  toggle: page(() => import("./pages/TogglePage").then((m) => ({ default: m.TogglePage }))),
  slider: page(() => import("./pages/SliderPage").then((m) => ({ default: m.SliderPage }))),
  label: page(() => import("./pages/LabelPage").then((m) => ({ default: m.LabelPage }))),
  separator: page(() => import("./pages/SeparatorPage").then((m) => ({ default: m.SeparatorPage }))),
  avatar: page(() => import("./pages/AvatarPage").then((m) => ({ default: m.AvatarPage }))),
  tabs: page(() => import("./pages/TabsPage").then((m) => ({ default: m.TabsPage }))),
  dialog: page(() => import("./pages/DialogPage").then((m) => ({ default: m.DialogPage }))),
  drawer: page(() => import("./pages/DrawerPage").then((m) => ({ default: m.DrawerPage }))),
  "alert-dialog": page(() => import("./pages/AlertDialogPage").then((m) => ({ default: m.AlertDialogPage }))),
  "dropdown-menu": page(() => import("./pages/DropdownMenuPage").then((m) => ({ default: m.DropdownMenuPage }))),
  popover: page(() => import("./pages/PopoverPage").then((m) => ({ default: m.PopoverPage }))),
  tooltip: page(() => import("./pages/TooltipPage").then((m) => ({ default: m.TooltipPage }))),
  toast: page(() => import("./pages/ToastPage").then((m) => ({ default: m.ToastPage }))),
  progress: page(() => import("./pages/ProgressPage").then((m) => ({ default: m.ProgressPage }))),
  accordion: page(() => import("./pages/AccordionPage").then((m) => ({ default: m.AccordionPage }))),
  collapsible: page(() => import("./pages/CollapsiblePage").then((m) => ({ default: m.CollapsiblePage }))),
  "scroll-area": page(() => import("./pages/ScrollAreaPage").then((m) => ({ default: m.ScrollAreaPage }))),
  card: page(() => import("./pages/CardPage").then((m) => ({ default: m.CardPage }))),
  skeleton: page(() => import("./pages/SkeletonPage").then((m) => ({ default: m.SkeletonPage }))),
  spinner: page(() => import("./pages/SpinnerPage").then((m) => ({ default: m.SpinnerPage }))),
  kbd: page(() => import("./pages/KbdPage").then((m) => ({ default: m.KbdPage }))),
  chip: page(() => import("./pages/ChipPage").then((m) => ({ default: m.ChipPage }))),
  code: page(() => import("./pages/CodePage").then((m) => ({ default: m.CodePage }))),
  "color-picker": page(() => import("./pages/ColorPickerPage").then((m) => ({ default: m.ColorPickerPage }))),
  "color-ring": page(() => import("./pages/ColorRingPage").then((m) => ({ default: m.ColorRingPage }))),
  composition: page(() => import("./pages/CompositionPage").then((m) => ({ default: m.CompositionPage }))),
  layout: page(() => import("./pages/LayoutPage").then((m) => ({ default: m.LayoutPage }))),
  header: page(() => import("./pages/HeaderPage").then((m) => ({ default: m.HeaderPage }))),
  nav: page(() => import("./pages/NavPage").then((m) => ({ default: m.NavPage }))),
  sidebar: page(() => import("./pages/SidebarPage").then((m) => ({ default: m.SidebarPage }))),
  breadcrumb: page(() => import("./pages/BreadcrumbPage").then((m) => ({ default: m.BreadcrumbPage }))),
  "date-picker": page(() => import("./pages/DatePickerPage").then((m) => ({ default: m.DatePickerPage }))),
  "data-table": page(() => import("./pages/DataTablePage").then((m) => ({ default: m.DataTablePage }))),
  "data-table-users": page(() => import("./pages/DataTableUsersPage").then((m) => ({ default: m.DataTableUsersPage }))),
  "data-table-products": page(() => import("./pages/DataTableProductsPage").then((m) => ({ default: m.DataTableProductsPage }))),
  "data-table-orders": page(() => import("./pages/DataTableOrdersPage").then((m) => ({ default: m.DataTableOrdersPage }))),
  table: page(() => import("./pages/TablePage").then((m) => ({ default: m.TablePage }))),
  utilities: page(() => import("./pages/UtilitiesPage").then((m) => ({ default: m.UtilitiesPage }))),
  "tokens-reference": page(() => import("./pages/TokensReferencePage").then((m) => ({ default: m.TokensReferencePage }))),
  "ai-integration": page(() => import("./pages/AiIntegrationPage").then((m) => ({ default: m.AiIntegrationPage }))),
  rtl: page(() => import("./pages/RTLPage").then((m) => ({ default: m.RTLPage }))),
  icons: page(() => import("./pages/IconsPage").then((m) => ({ default: m.IconsPage }))),
  heading: page(() => import("./pages/HeadingPage").then((m) => ({ default: m.HeadingPage }))),
  text: page(() => import("./pages/TextPage").then((m) => ({ default: m.TextPage }))),
  flag: page(() => import("./pages/FlagPage").then((m) => ({ default: m.FlagPage }))),
  "phone-input": page(() => import("./pages/PhoneInputPage").then((m) => ({ default: m.PhoneInputPage }))),
  "language-picker": page(() => import("./pages/LanguagePickerPage").then((m) => ({ default: m.LanguagePickerPage }))),
  "bottom-nav": page(() => import("./pages/BottomNavPage").then((m) => ({ default: m.BottomNavPage }))),
  pagination: page(() => import("./pages/PaginationPage").then((m) => ({ default: m.PaginationPage }))),
  form: page(() => import("./pages/FormPage").then((m) => ({ default: m.FormPage }))),
  "file-upload": page(() => import("./pages/FileUploadPage").then((m) => ({ default: m.FileUploadPage }))),
  command: page(() => import("./pages/CommandPage").then((m) => ({ default: m.CommandPage }))),
  "empty-state": page(() => import("./pages/EmptyStatePage").then((m) => ({ default: m.EmptyStatePage }))),
  "error-page": page(() => import("./pages/ErrorPagePage").then((m) => ({ default: m.ErrorPagePage }))),
  fieldset: page(() => import("./pages/FieldsetPage").then((m) => ({ default: m.FieldsetPage }))),
  stepper: page(() => import("./pages/StepperPage").then((m) => ({ default: m.StepperPage }))),
  charts: page(() => import("./pages/ChartsPage").then((m) => ({ default: m.ChartsPage }))),
  wave: page(() => import("./pages/WavePage").then((m) => ({ default: m.WavePage }))),
  shaders: page(() => import("./pages/ShadersPage").then((m) => ({ default: m.ShadersPage }))),
  timeline: page(() => import("./pages/TimelinePage").then((m) => ({ default: m.TimelinePage }))),
  "tag-input": page(() => import("./pages/TagInputPage").then((m) => ({ default: m.TagInputPage }))),
  carousel: page(() => import("./pages/CarouselPage").then((m) => ({ default: m.CarouselPage }))),
  flow: page(() => import("./pages/FlowPage").then((m) => ({ default: m.FlowPage }))),
};

/* A page for a component that only React Native has. The layout fills it from the native packages. */
const NativeOnly = () => null;
for (const id of NATIVE_ONLY) PAGES[id] = NativeOnly;

const Layout = page(() => import("./components/Layout").then((m) => ({ default: m.Layout })));
const NOT_FOUND = "not-found";

/* Full-width pages that draw their own <main>, without the docs rail. */
const SITE_PAGES: Record<string, ComponentType<{ dark: boolean; radius?: string; surfaceStyle: SurfaceStyle; choice: SurfaceChoice; onSurfaceStyleChange: (style: SurfaceChoice) => void }> & Loaded> = {
  home: page(() => import("./site/Landing").then((m) => ({ default: m.Landing }))),
  components: page(() => import("./site/ComponentsPage").then((m) => ({ default: m.ComponentsPage }))),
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
function parseHash(hash = window.location.hash): { locale: Locale; page: string } {
  const raw = hash.replace(/^#\/?/, "").replace(/\/+$/, "");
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

/** Fetches the code of a page. A failed fetch is tried again, and reported, when the page opens. */
function preload(id: string) {
  const known = PAGES[id] ?? SITE_PAGES[id];
  void known?.load?.().catch(() => {});
  if (!PAGES[id]) return;
  void Layout.load().catch(() => {});
  if (isComponentPage(id)) void import("./site/specimens").catch(() => {});
  if (readSettings().platform === "react-native") preloadNative(id);
}

/** A link says where the reader is about to go: its page is on the way before the click is over.
    Once the site is at rest it also fetches what every component page shares. */
function usePreloading() {
  useEffect(() => {
    const ahead = (event: Event) => {
      const href = (event.target as Element | null)?.closest?.('a[href^="#/"]')?.getAttribute("href");
      if (href) preload(parseHash(href).page);
    };
    const signs = ["pointerover", "pointerdown", "focusin"];
    for (const type of signs) document.addEventListener(type, ahead, { passive: true });
    const saves = (navigator as Navigator & { connection?: { saveData?: boolean } }).connection?.saveData;
    const shared = () => { preload("components"); void Layout.load().then(() => import("./site/specimens")).catch(() => {}); };
    const idle = window.setTimeout(() => (window.requestIdleCallback ?? ((run: () => void) => run()))(shared), 1500);
    if (saves) window.clearTimeout(idle);
    return () => { window.clearTimeout(idle); for (const type of signs) document.removeEventListener(type, ahead); };
  }, []);
}

/** How long the header has to itself when it changes shape. Building a page holds up everything that moves. */
const HEADER_LEAD = 280;

/** The page that is built. A click shows the next page's title and skeleton at once; this follows when that has been
    painted, and its page takes the skeleton's place when it is ready. `moved` is true after the first change of page. */
function useBuiltPage(next: string): [built: string, moved: boolean] {
  const [built, setBuilt] = useState(next);
  const [moved, setMoved] = useState(false);
  useEffect(() => {
    if (next === built) return;
    setMoved(true);
    preload(next);
    const reshapes = (next === "home") !== (built === "home");
    const still = document.documentElement.dataset.motion === "none" || window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let timer = 0;
    const frame = requestAnimationFrame(() => {
      timer = window.setTimeout(() => startTransition(() => setBuilt(next)), reshapes && !still ? HEADER_LEAD : 0);
    });
    return () => { cancelAnimationFrame(frame); window.clearTimeout(timer); };
  }, [next, built]);
  return [built, moved];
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
/** Crystal is liquid glass that holds still while the page moves. The engine knows it as a mode of that style; a reader picks it on its own. */
export type SurfaceChoice = SurfaceStyle | "crystal";
const SURFACE_CHOICES: SurfaceChoice[] = ["bordered", "tonal", "elevated", "glass", "liquid-glass", "crystal"];

const SETTINGS_KEY = "virtari.docs.settings";
const RADIUS_MODES: RadiusMode[] = ["auto", "sharp", "soft", "round", "pill"];

export type Settings = {
  dark: boolean;
  radius: RadiusMode;
  direction: Direction;
  locale: Locale;
  microInteractions: boolean;
  animations: boolean;
  surfaceStyle: SurfaceChoice;
  /** Whose code the component pages show. */
  platform: Platform;
};

const DEFAULT_SETTINGS: Settings = {
  dark: true,
  radius: "auto",
  direction: "ltr",
  locale: DEFAULT_LOCALE,
  microInteractions: true,
  animations: true,
  surfaceStyle: "tonal",
  platform: "react",
};

function readSettings(): Settings {
  try {
    const raw = window.localStorage.getItem(SETTINGS_KEY);
    if (!raw) return DEFAULT_SETTINGS;
    const parsed = JSON.parse(raw) as Partial<Settings> & { theme?: string };
    return {
      /* The older `dark: false` was saved for everyone who never chose a theme, so only `theme` counts. */
      dark: parsed.theme === "light" ? false : DEFAULT_SETTINGS.dark,
      surfaceStyle: SURFACE_CHOICES.includes(parsed.surfaceStyle as SurfaceChoice) ? parsed.surfaceStyle! : DEFAULT_SETTINGS.surfaceStyle,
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
      platform: isPlatform(parsed.platform) ? parsed.platform : DEFAULT_SETTINGS.platform,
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
  usePreloading();
  const [hashLocale, activePage] = route.split("|") as [Locale, string];
  const [built, moved] = useBuiltPage(activePage);
  const [dark, setDark] = useState(() => saved.dark);
  const [radius, setRadius] = useState<RadiusMode>(() => saved.radius);
  const [surfaceStyle, setSurfaceStyle] = useState<SurfaceChoice>(() => saved.surfaceStyle);
  const crystal = surfaceStyle === "crystal";
  const material: SurfaceStyle = crystal ? "liquid-glass" : surfaceStyle;
  const [direction, setDirection] = useState<Direction>(() =>
    window.location.hash && hashLocale !== saved.locale ? defaultDirection(hashLocale) : saved.direction,
  );
  const [locale, setLocaleState] = useState<Locale>(() => (window.location.hash ? hashLocale : saved.locale));
  const [microInteractions, setMicroInteractions] = useState(() => saved.microInteractions);
  const [animations, setAnimations] = useState(() => saved.animations);
  const [platform, setPlatform] = useState(() => saved.platform);
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [arrived, setArrived] = useState<string | null>(null);

  const SitePage = SITE_PAGES[activePage];
  const Page = PAGES[activePage] ?? Fragment;

  /* Localized meta — falls back to the id if a translation is missing. */
  const meta = {
    title: t(`pageMeta:${activePage}.title`, { defaultValue: activePage }),
    description: t(`pageMeta:${activePage}.description`, { defaultValue: "" }),
  };

  /* The skeleton lies over the page until the page says it can be seen. The landing page has its own entrance. */
  const waiting = arrived !== activePage && <PageSkeleton page={activePage} title={meta.title} description={meta.description} />;
  const arrival = <Arrived key={activePage} page={activePage} surfaceStyle={activePage === "home" ? "tonal" : surfaceStyle} onArrive={setArrived} />;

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
    root.setAttribute("data-surface-style", material);
    /* Said either way, so liquid glass stays liquid on a phone and crystal is only ever a choice. */
    root.setAttribute("data-vds-liquid-mode", crystal ? "crystal" : "liquid");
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
        JSON.stringify({ theme: dark ? "dark" : "light", radius, direction, locale, microInteractions, animations, surfaceStyle, platform }),
      );
    } catch {
      /* storage disabled — ignore */
    }
  }, [dark, radius, direction, locale, microInteractions, animations, surfaceStyle, material, crystal, platform]);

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

  const settings = {
    dark, onToggleDark: setDark, radius, onRadiusChange: setRadius, surfaceStyle, onSurfaceStyleChange: setSurfaceStyle,
    direction, onDirectionChange: setDirection, locale, onLocaleChange: handleLocaleChange,
    microInteractions, onMicroInteractionsChange: setMicroInteractions,
    animations, onAnimationsChange: setAnimations,
  };

  return (
    <div
      data-theme={dark ? "dark" : "light"}
      data-surface-style={material}
      data-radius={radius !== "auto" ? radius : undefined}
      data-vds-drawer-wrapper
      data-page={activePage}
      data-moved={moved || undefined}
      className="docs-app"
    >
      <MobileSidebar open={sidebarOpen} onOpenChange={setSidebarOpen} activePage={activePage} hrefFor={hrefFor} />
      <SiteHeader {...settings} activePage={activePage} hrefFor={hrefFor} onNavigate={handleNavigate} onToggleSidebar={() => setSidebarOpen((v) => !v)} />
      <PageErrorBoundary page={activePage}>
        {SitePage ? (
          <div className="page-stack">
            {waiting}
            <Suspense fallback={null}>
              {built === activePage && <><SitePage dark={dark} radius={radius !== "auto" ? radius : undefined} surfaceStyle={material} choice={surfaceStyle} onSurfaceStyleChange={setSurfaceStyle} />{arrival}</>}
            </Suspense>
          </div>
        ) : (
          <div className="docs-workspace">
            <Sidebar activePage={activePage} hrefFor={hrefFor} />
            {waiting}
            <Suspense fallback={null}>
              {built === activePage && (
                <Layout {...settings} platform={platform} onPlatformChange={setPlatform} activePage={activePage} hrefFor={hrefFor} title={meta.title} description={meta.description} arrival={arrival}>
                  <SiteThemeContext.Provider value={{ dark, setDark }}><Page /></SiteThemeContext.Provider>
                </Layout>
              )}
            </Suspense>
          </div>
        )}
      </PageErrorBoundary>
      <SiteFooter />
      <KeepLight glass={GLASS.has(surfaceStyle)} />
      {built !== "toast" && <Toaster />}
    </div>
  );
}

export { SUPPORTED_LOCALES };
