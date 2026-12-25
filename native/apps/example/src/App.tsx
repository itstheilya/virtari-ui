import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_700Bold } from "@expo-google-fonts/geist/700Bold";
import { GeistMono_400Regular } from "@expo-google-fonts/geist-mono/400Regular";
import { Vazirmatn_400Regular } from "@expo-google-fonts/vazirmatn/400Regular";
import { Vazirmatn_500Medium } from "@expo-google-fonts/vazirmatn/500Medium";
import { Vazirmatn_600SemiBold } from "@expo-google-fonts/vazirmatn/600SemiBold";
import { Vazirmatn_700Bold } from "@expo-google-fonts/vazirmatn/700Bold";
import { Suspense, useMemo, useState } from "react";
import { Platform, ScrollView, View, useColorScheme } from "react-native";
import { StatusBar } from "expo-status-bar";
import { SafeAreaView } from "react-native-safe-area-context";
import { VirtariProvider, tonal, useTheme, type ColorScheme, type Direction, type RadiusMode, type SurfaceMode, type SurfaceStyle } from "@virtari-packages/native-core";
import { Button } from "@virtari-packages/native-button";
import { useVirtariFonts } from "@virtari-packages/native-fonts";
import { bordered } from "@virtari-packages/native-surface-bordered";
import { elevated } from "@virtari-packages/native-surface-elevated";
import { glass } from "@virtari-packages/native-surface-glass";
import { crystalGlass, liquidGlass } from "@virtari-packages/native-surface-liquid-glass";
import { ErrorBoundary, ErrorPage, ErrorPageActions, ErrorPageArt, ErrorPageCode, ErrorPageDescription, ErrorPageMedia, ErrorPageTitle } from "@virtari-packages/native-error-page";
import { Heading, Text } from "@virtari-packages/native-text";
import { ThemeTransition } from "@virtari-packages/native-theme-transition";
import { Wave } from "@virtari-packages/native-wave";
import { AppThemeContext } from "./appTheme";
import { pages } from "./pages";

interface Settings { theme: "system" | ColorScheme; style: SurfaceStyle; radius: RadiusMode | "auto"; dir: Direction; motion: "system" | "reduced"; glass: keyof typeof GLASS }
/* How much of liquid glass is live. */
const GLASS = { crystal: crystalGlass, liquid: liquidGlass };
const THEMES: Settings["theme"][] = ["system", "light", "dark", "dark-oled"];
/* The example offers every mode, so it installs every mode. An app imports only the one it ships. */
const MODES: Record<SurfaceStyle, SurfaceMode> = { tonal, bordered, elevated, glass, "liquid-glass": liquidGlass };
const STYLES = Object.keys(MODES) as SurfaceStyle[];
/* `auto` leaves the corners to the mode: liquid glass is round, the others are soft. */
const RADII: Settings["radius"][] = ["auto", "soft", "sharp", "round", "pill"];
/* The right-to-left pages of the example are read as Persian. */
const FONTS = { Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, GeistMono_400Regular, Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold };
const next = <T,>(list: readonly T[], value: T) => list[(list.indexOf(value) + 1) % list.length]!;

/** On web, `?page=Button&theme=dark&style=glass&radius=pill&dir=rtl&motion=reduced` opens a page in that state. */
function fromAddress(): { page: string | null; settings: Settings } {
  const query = new URLSearchParams(Platform.OS === "web" ? window.location.search : "");
  return {
    page: query.get("page"),
    settings: {
      theme: (query.get("theme") as Settings["theme"]) ?? "system",
      glass: query.get("glass") === "liquid" ? "liquid" : "crystal",
      style: STYLES.find((name) => name === query.get("style")) ?? "tonal",
      radius: (query.get("radius") as Settings["radius"]) ?? "auto",
      dir: (query.get("dir") as Direction) ?? "ltr",
      motion: (query.get("motion") as Settings["motion"]) ?? "system",
    },
  };
}

export function App() {
  const [start] = useState(fromAddress);
  const [settings, setSettings] = useState(start.settings);
  const [page, setPage] = useState(start.page);
  const fonts = useVirtariFonts(FONTS, settings.dir === "rtl" ? "fa" : "en");
  const device = useColorScheme();
  const dark = settings.theme === "system" ? device === "dark" : settings.theme !== "light";
  const appTheme = useMemo(() => ({ dark, setDark: (next: boolean) => setSettings((now) => ({ ...now, theme: next ? "dark" : "light" })) }), [dark]);
  return (
    <ThemeTransition>
    <Wave>
    <AppThemeContext.Provider value={appTheme}>
    <VirtariProvider theme={settings.theme} surfaceStyle={settings.style === "liquid-glass" ? GLASS[settings.glass] : MODES[settings.style]} radius={settings.radius === "auto" ? undefined : settings.radius} fonts={fonts} dir={settings.dir} motion={settings.motion}>
      <ErrorBoundary
        resetKeys={[page]}
        fallback={
          <ErrorPage focusOnMount>
            <ErrorPageMedia><ErrorPageArt kind="crash" /></ErrorPageMedia>
            <ErrorPageTitle>This page stopped working</ErrorPageTitle>
            <ErrorPageDescription>The other pages still work.</ErrorPageDescription>
            <ErrorPageActions><Button size="lg" onPress={() => setPage(null)}>All components</Button></ErrorPageActions>
          </ErrorPage>
        }
      >
        {page && !pages[page] ? (
          <ErrorPage>
            <ErrorPageMedia><ErrorPageArt kind="not-found" /></ErrorPageMedia>
            <ErrorPageCode>Error 404</ErrorPageCode>
            <ErrorPageTitle>There is no such page</ErrorPageTitle>
            <ErrorPageDescription>{`No component is called ${page}.`}</ErrorPageDescription>
            <ErrorPageActions><Button size="lg" onPress={() => setPage(null)}>All components</Button></ErrorPageActions>
          </ErrorPage>
        ) : (
          <Shell page={page} setPage={setPage} settings={settings} change={(patch) => setSettings((now) => ({ ...now, ...patch }))} />
        )}
      </ErrorBoundary>
    </VirtariProvider>
    </AppThemeContext.Provider>
    </Wave>
    </ThemeTransition>
  );
}

function Shell({ page, setPage, settings, change }: { page: string | null; setPage: (page: string | null) => void; settings: Settings; change: (patch: Partial<Settings>) => void }) {
  const theme = useTheme();
  const Page = page ? pages[page] : undefined;
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <StatusBar style={theme.isDark ? "light" : "dark"} />
      <ScrollView
        contentContainerStyle={{ padding: theme.space[4], gap: theme.spacing.gapSection, width: "100%", maxWidth: theme.layout.containerWidthXl, alignSelf: "center" }}
        keyboardShouldPersistTaps="handled"
      >
        {Page ? (
          <>
            <View style={{ gap: theme.spacing.stackGap }}>
              <Button variant="ghost" size="sm" style={{ alignSelf: "flex-start" }} onPress={() => setPage(null)}>All components</Button>
              <Heading level={1} size="6">{page}</Heading>
            </View>
            <Suspense fallback={null}><Page /></Suspense>
          </>
        ) : (
          <>
            <Heading level={1} size="6">Virtari Native</Heading>
            <Text tone="muted">Every setting below applies to the whole app, so each component can be checked in every mode.</Text>
            <View style={{ flexDirection: "row", flexWrap: "wrap", gap: theme.spacing.clusterGap }}>
              <Button size="sm" variant="soft" onPress={() => change({ theme: next(THEMES, settings.theme) })}>{`Theme: ${settings.theme}`}</Button>
              <Button size="sm" variant="soft" onPress={() => change({ style: next(STYLES, settings.style) })}>{`Surface: ${settings.style}`}</Button>
              {settings.style === "liquid-glass" ? <Button size="sm" variant="soft" onPress={() => change({ glass: next(["crystal", "liquid"] as const, settings.glass) })}>{settings.glass === "crystal" ? "Crystal glass" : "Liquid glass"}</Button> : null}
              <Button size="sm" variant="soft" onPress={() => change({ radius: next(RADII, settings.radius) })}>{`Radius: ${settings.radius}`}</Button>
              <Button size="sm" variant="soft" onPress={() => change({ dir: settings.dir === "ltr" ? "rtl" : "ltr" })}>{`Direction: ${settings.dir}`}</Button>
            </View>
            <View style={{ gap: theme.spacing.labelGap }}>
              {Object.keys(pages).sort().map((name) => (
                <Button key={name} variant="ghost" color="contrast" fullWidth style={{ alignItems: "flex-start" }} onPress={() => setPage(name)}>{name}</Button>
              ))}
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}
