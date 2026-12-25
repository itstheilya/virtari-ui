/*
 * The page scripts/editor-look.mjs opens to measure the native editors in a browser: one editor, one document, nothing else.
 * It is not part of the example app. The script sets `window.__LOOK__` before this file runs.
 */
import { Geist_400Regular } from "@expo-google-fonts/geist/400Regular";
import { Geist_500Medium } from "@expo-google-fonts/geist/500Medium";
import { Geist_600SemiBold } from "@expo-google-fonts/geist/600SemiBold";
import { Geist_700Bold } from "@expo-google-fonts/geist/700Bold";
import { GeistMono_400Regular } from "@expo-google-fonts/geist-mono/400Regular";
import { Vazirmatn_400Regular } from "@expo-google-fonts/vazirmatn/400Regular";
import { Vazirmatn_500Medium } from "@expo-google-fonts/vazirmatn/500Medium";
import { Vazirmatn_600SemiBold } from "@expo-google-fonts/vazirmatn/600SemiBold";
import { Vazirmatn_700Bold } from "@expo-google-fonts/vazirmatn/700Bold";
import { registerRootComponent } from "expo";
import { ScrollView, View } from "react-native";
import { VirtariProvider, tonal, useTheme, type ColorScheme, type Direction, type RadiusMode, type SurfaceMode, type SurfaceStyle } from "@virtari-packages/native-core";
import { Editor, toHTML, type EditorValue } from "@virtari-packages/native-editor";
import { toLexical, toYoopta } from "@virtari-packages/native-editor-formats";
import { RichEditor, RichText } from "@virtari-packages/native-editor-rich";
import { useVirtariFonts } from "@virtari-packages/native-fonts";
import { bordered } from "@virtari-packages/native-surface-bordered";
import { elevated } from "@virtari-packages/native-surface-elevated";
import { glass } from "@virtari-packages/native-surface-glass";
import { liquidGlass } from "@virtari-packages/native-surface-liquid-glass";

interface Look {
  target: "editor" | "rich" | "rich-text" | "convert";
  editable: boolean;
  theme: ColorScheme;
  style: SurfaceStyle;
  radius?: RadiusMode;
  dir: Direction;
  value: EditorValue;
  /** The same document as HTML, for the editors that hold HTML. */
  html: string;
}

const MODES: Record<SurfaceStyle, SurfaceMode> = { tonal, bordered, elevated, glass, "liquid-glass": liquidGlass };
const FONTS = { Geist_400Regular, Geist_500Medium, Geist_600SemiBold, Geist_700Bold, GeistMono_400Regular, Vazirmatn_400Regular, Vazirmatn_500Medium, Vazirmatn_600SemiBold, Vazirmatn_700Bold };
const look = (globalThis as unknown as { __LOOK__: Look }).__LOOK__;
/* The script asks this page for the document in the web editors' formats, so every editor is given the same one. */
Object.assign(globalThis, { lookConvert: { toLexical, toYoopta, toHTML } });

/* The threads the document's comment marks point at, so they are painted. */
const COMMENTS = ["c1", "c2"].map((id) => ({ id, quote: "", body: "A note", createdAt: "2026-01-01T00:00:00.000Z", status: "open" as const }));

function Page() {
  const theme = useTheme();
  return (
    <ScrollView testID="look-scroll" style={{ flex: 1, backgroundColor: theme.color.bg }} contentContainerStyle={{ padding: theme.space[4] }}>
      <View testID="look-root">
        {look.target === "editor" ? <Editor defaultValue={look.value} comments={COMMENTS} readOnly={!look.editable} statusBar={look.editable} toolbarPlacement="top" /> : null}
        {look.target === "rich" ? <RichEditor defaultValue={look.html} allowLossyEditing toolbarPlacement="top" /> : null}
        {look.target === "rich-text" ? <RichText html={look.html} /> : null}
      </View>
    </ScrollView>
  );
}

function Root() {
  const fonts = useVirtariFonts(FONTS, look.dir === "rtl" ? "fa" : "en");
  return (
    <VirtariProvider theme={look.theme} surfaceStyle={MODES[look.style]} radius={look.radius} fonts={fonts} dir={look.dir} motion="reduced">
      <Page />
    </VirtariProvider>
  );
}

registerRootComponent(Root);
