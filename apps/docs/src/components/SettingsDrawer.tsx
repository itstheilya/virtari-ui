import type { ReactNode } from "react";
import { useTranslation } from "react-i18next";
import { Drawer, DrawerBody, DrawerClose, DrawerContent, DrawerDescription, DrawerHeader, DrawerTitle } from "@virtari-packages/react-drawer";
import { Button } from "@virtari-packages/react-button";
import { SegmentedControl, SegmentedControlItem } from "@virtari-packages/react-segmented-control";
import { Switch } from "@virtari-packages/react-switch";
import { ScrollArea } from "@virtari-packages/react-scroll-area";
import { IconClick, IconMoon, IconSun, IconTextDirectionLtr, IconTextDirectionRtl, IconWaveSine, IconX } from "@virtari-packages/react-icons";
import { SURFACE_CHOICES } from "../site/surfaces";
import { useSite } from "../site/useSite";
import type { RadiusMode, Direction, SurfaceChoice } from "../App";
import { SUPPORTED_LOCALES, type Locale } from "../i18n";

/** One corner of a box, drawn with the radius it stands for. `auto` is dashed: the surface style decides. */
const CORNERS: { value: RadiusMode; i18nKey: string; path: string }[] = [
  { value: "auto", i18nKey: "settings.radiusAuto", path: "M4 20V11a7 7 0 0 1 7-7h9" },
  { value: "sharp", i18nKey: "settings.radiusSharp", path: "M4 20V4h16" },
  { value: "soft", i18nKey: "settings.radiusSoft", path: "M4 20V9a5 5 0 0 1 5-5h11" },
  { value: "round", i18nKey: "settings.radiusRound", path: "M4 20v-6A10 10 0 0 1 14 4h6" },
  { value: "pill", i18nKey: "settings.radiusPill", path: "M4 20A16 16 0 0 1 20 4" },
];

function CornerIcon({ path, dashed }: { path: string; dashed: boolean }) {
  return <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" strokeDasharray={dashed ? "3 4" : undefined}><path d={path} /></svg>;
}

/** Two sheets, separated the way each surface style separates them. */
function SurfaceIcon({ surface }: { surface: SurfaceChoice }) {
  const back = <rect x="3" y="3" width="13" height="13" rx="3.5" />;
  const front = <rect x="8" y="8" width="13" height="13" rx="3.5" />;
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="none">
      {surface === "tonal" && <><g fill="currentColor" opacity=".35">{back}</g><g fill="currentColor">{front}</g></>}
      {surface === "bordered" && <g stroke="currentColor" strokeWidth={1.75}><path d="M8 16H6.5A3.5 3.5 0 0 1 3 12.5V6.5A3.5 3.5 0 0 1 6.5 3h6A3.5 3.5 0 0 1 16 6.5V8" />{front}</g>}
      {surface === "elevated" && <><rect x="6" y="9" width="14" height="13" rx="4" fill="currentColor" opacity=".35" /><rect x="4" y="3" width="16" height="15" rx="3.5" fill="currentColor" /></>}
      {surface === "glass" && <><circle cx="9" cy="9" r="6" fill="currentColor" /><rect x="8" y="8" width="13" height="13" rx="3.5" fill="currentColor" fillOpacity=".35" stroke="currentColor" strokeWidth={1.5} /></>}
      {surface === "liquid-glass" && <><path d="M12 3c3.6 4.2 6 7.4 6 11a6 6 0 0 1-12 0c0-3.6 2.4-6.8 6-11Z" stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round" /><path d="M9.5 14.5A2.7 2.7 0 0 0 12 17" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" /></>}
      {surface === "crystal" && <g stroke="currentColor" strokeWidth={1.75} strokeLinejoin="round"><path d="M12 2.5 19 7v10l-7 4.5L5 17V7Z" /><path d="M5 7l7 4 7-4M12 11v10.5" /></g>}
    </svg>
  );
}

function Setting({ label, children }: { label: string; children: ReactNode }) {
  return <section className="settings-part"><h3>{label}</h3>{children}</section>;
}

function SwitchRow({ icon, title, hint, checked, onChange }: { icon: ReactNode; title: string; hint: string; checked: boolean; onChange: (on: boolean) => void }) {
  return (
    <label className="settings-row">
      <span className="settings-row-icon" aria-hidden="true">{icon}</span>
      <span className="settings-row-text"><span>{title}</span><small>{hint}</small></span>
      <Switch checked={checked} onCheckedChange={onChange} aria-label={title} />
    </label>
  );
}

/** Everything a reader can change about the site, each choice on one line. */
export function SettingsDrawer({
  open,
  onOpenChange,
  dark,
  onDarkChange,
  radius,
  onRadiusChange,
  surfaceStyle,
  onSurfaceStyleChange,
  direction,
  onDirectionChange,
  locale,
  onLocaleChange,
  microInteractions,
  animations,
  onMicroInteractionsChange,
  onAnimationsChange,
  onCloseAutoFocus,
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  dark: boolean;
  onDarkChange: (dark: boolean) => void;
  radius: RadiusMode;
  onRadiusChange: (radius: RadiusMode) => void;
  surfaceStyle: SurfaceChoice;
  onSurfaceStyleChange: (style: SurfaceChoice) => void;
  direction: Direction;
  onDirectionChange: (direction: Direction) => void;
  locale: Locale;
  onLocaleChange: (locale: Locale) => void;
  microInteractions: boolean;
  animations: boolean;
  onMicroInteractionsChange: (v: boolean) => void;
  onAnimationsChange: (v: boolean) => void;
  onCloseAutoFocus?: (event: Event) => void;
}) {
  const { t } = useTranslation();
  const { say, pick } = useSite();
  const surfaceLabel = say("Surface style", "سبک سطوح");

  return (
    <Drawer direction="right" open={open} onOpenChange={onOpenChange} sizeMode="fixed" size="min(24rem, 92vw)" indicator="hidden">
      <DrawerContent className="settings-drawer" aria-label={t("settings.title")} onCloseAutoFocus={onCloseAutoFocus}>
        <DrawerHeader className="settings-head">
          <DrawerTitle>{t("settings.title")}</DrawerTitle>
          <DrawerDescription className="site-hidden-heading">{t("settings.description")}</DrawerDescription>
          <DrawerClose asChild><Button variant="ghost" color="contrast" aria-label={t("settings.close")}><IconX size={18} /></Button></DrawerClose>
        </DrawerHeader>
        <DrawerBody className="settings-body">
          <ScrollArea className="settings-scroll" viewportProps={{ role: "region", "aria-label": t("settings.title") }}><div className="settings-parts">
            <Setting label={t("settings.theme")}>
              <SegmentedControl fullWidth value={dark ? "dark" : "light"} onValueChange={value => onDarkChange(value === "dark")} aria-label={t("settings.theme")}>
                <SegmentedControlItem value="light" icon={<IconSun />}>{t("settings.themeLight")}</SegmentedControlItem>
                <SegmentedControlItem value="dark" icon={<IconMoon />}>{t("settings.themeDark")}</SegmentedControlItem>
              </SegmentedControl>
            </Setting>
            <Setting label={surfaceLabel}>
              <SegmentedControl className="settings-surfaces" fullWidth orientation="vertical" value={surfaceStyle} onValueChange={value => onSurfaceStyleChange(value as SurfaceChoice)} aria-label={surfaceLabel}>
                {SURFACE_CHOICES.map(surface => <SegmentedControlItem key={surface.id} value={surface.id} icon={<SurfaceIcon surface={surface.id} />} aria-label={pick(surface.name)}>
                  <span className="settings-surface"><span>{pick(surface.name)}</span><small>{pick(surface.cue)}</small></span>
                </SegmentedControlItem>)}
              </SegmentedControl>
            </Setting>
            <Setting label={t("settings.radius")}>
              <SegmentedControl className="settings-corners" fullWidth value={radius} onValueChange={value => onRadiusChange(value as RadiusMode)} aria-label={t("settings.radius")}>
                {CORNERS.map(corner => <SegmentedControlItem key={corner.value} value={corner.value} icon={<CornerIcon path={corner.path} dashed={corner.value === "auto"} />}>{t(corner.i18nKey)}</SegmentedControlItem>)}
              </SegmentedControl>
            </Setting>
            <Setting label={t("settings.language")}>
              <SegmentedControl fullWidth value={locale} onValueChange={value => onLocaleChange(value as Locale)} aria-label={t("settings.language")}>
                {SUPPORTED_LOCALES.map(value => <SegmentedControlItem key={value} value={value}>{t(value === "fa" ? "settings.langPersian" : "settings.langEnglish")}</SegmentedControlItem>)}
              </SegmentedControl>
            </Setting>
            <Setting label={t("settings.direction")}>
              <SegmentedControl fullWidth value={direction} onValueChange={value => onDirectionChange(value as Direction)} aria-label={t("settings.direction")}>
                <SegmentedControlItem value="ltr" icon={<IconTextDirectionLtr />}>{t("settings.dirLtr")}</SegmentedControlItem>
                <SegmentedControlItem value="rtl" icon={<IconTextDirectionRtl />}>{t("settings.dirRtl")}</SegmentedControlItem>
              </SegmentedControl>
            </Setting>
            <Setting label={say("Motion", "حرکت")}>
              <div className="settings-rows">
                <SwitchRow icon={<IconWaveSine size={18} />} title={t("settings.animations")} hint={t("settings.animationsHint")} checked={animations} onChange={onAnimationsChange} />
                <SwitchRow icon={<IconClick size={18} />} title={t("settings.microInteractions")} hint={t("settings.microInteractionsHint")} checked={microInteractions} onChange={onMicroInteractionsChange} />
              </div>
            </Setting>
          </div></ScrollArea>
        </DrawerBody>
      </DrawerContent>
    </Drawer>
  );
}
