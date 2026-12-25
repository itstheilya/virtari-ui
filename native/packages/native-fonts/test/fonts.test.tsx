import { readFileSync } from "node:fs";
import path from "node:path";
import { Text } from "react-native";
import { createTheme, useTheme } from "@virtari-packages/native-core";
import { act, render, screen } from "@virtari-packages/native-test";
import { fontFamilies, fontsFor, geist, geistMono, readexPro, useVirtariFonts, vazirmatn, type FontFiles } from "../src";

const mockLoaded = new Set<string>();
const mockLoads: { families: string[]; finish: () => void; fail: () => void }[] = [];
jest.mock("expo-font", () => ({
  FontDisplay: { SWAP: "swap" },
  isLoaded: (name: string) => mockLoaded.has(name),
  loadAsync: (definitions: { fontFamily: string }[]) => new Promise<void>((resolve, reject) => {
    const families = definitions.map((entry) => entry.fontFamily);
    mockLoads.push({ families, finish: () => { families.forEach((name) => mockLoaded.add(name)); resolve(); }, fail: () => reject(new Error("no file")) });
  }),
}));
beforeEach(() => { mockLoaded.clear(); mockLoads.length = 0; });

const latin: FontFiles = { Geist_400Regular: 1, Geist_500Medium: 2, Geist_600SemiBold: 3, Geist_700Bold: 4, GeistMono_400Regular: 5 };
const arabic: FontFiles = { ReadexPro_400Regular: 6, ReadexPro_700Bold: 7 };
const persian: FontFiles = { Vazirmatn_400Regular: 8 };

function Probe() {
  const theme = useTheme();
  return <Text testID="probe" style={theme.type("base", "semibold")}>{theme.type("sm", "normal", "normal", "mono").fontFamily}</Text>;
}
function App({ files, language }: { files: FontFiles; language?: string }) {
  const fonts = useVirtariFonts(files, language);
  return <Text testID="fonts">{JSON.stringify(fonts)}</Text>;
}
const fonts = () => JSON.parse(screen.getByTestId("fonts").props.children);
const loading = () => mockLoads.map((load) => load.families.join()).sort();

describe("fontsFor", () => {
  test("picks by language, not by direction", () => {
    expect(fontsFor("en")).toEqual({ sans: geist, mono: geistMono });
    expect(fontsFor("fa")).toEqual({ sans: vazirmatn, mono: geistMono });
    expect(fontsFor("ar")).toEqual({ sans: readexPro, mono: geistMono });
    // Right-to-left, and neither Arabic nor Persian.
    expect(fontsFor("he").sans).toBe(geist);
  });
  test("takes regional tags in either spelling and no language at all", () => {
    expect(fontsFor("ar-EG").sans).toBe(readexPro);
    expect(fontsFor("AR_sa").sans).toBe(readexPro);
    expect(fontsFor("fa-IR").sans).toBe(vazirmatn);
    expect(fontsFor("arn").sans).toBe(geist);
    expect(fontsFor().sans).toBe(geist);
    expect(fontsFor(null).sans).toBe(geist);
  });
  test("the theme draws every weight from the one family name", () => {
    const theme = createTheme({ fonts: fontsFor("fa") });
    expect(theme.type("sm", "medium")).toMatchObject({ fontFamily: "Vazirmatn", fontWeight: "500" });
    expect(theme.type("sm", "bold")).toMatchObject({ fontFamily: "Vazirmatn", fontWeight: "700" });
    expect(theme.type("sm", "normal", "normal", "mono").fontFamily).toBe("Geist Mono");
  });
});

describe("fontFamilies", () => {
  test("groups files into one family with a face per weight", () => {
    expect(fontFamilies({ Geist_700Bold: 4, Geist_400Regular: 1, GeistMono_400Regular: 5, Geist_400Regular_Italic: 9 })).toEqual([
      { fontFamily: "Geist", fontDefinitions: [
        { path: 1, weight: 400, style: "normal", display: "swap" },
        { path: 9, weight: 400, style: "italic", display: "swap" },
        { path: 4, weight: 700, style: "normal", display: "swap" },
      ] },
      { fontFamily: "Geist Mono", fontDefinitions: [{ path: 5, weight: 400, style: "normal", display: "swap" }] },
    ]);
  });
  test("takes a URL as well as a module", () => {
    expect(fontFamilies({ ReadexPro_500Medium: "https://example.com/readex.ttf" })[0]).toMatchObject({ fontFamily: "Readex Pro", fontDefinitions: [{ path: "https://example.com/readex.ttf", weight: 500 }] });
  });
  test("expo-font accepts what it returns", () => {
    // Its own check of the argument to loadAsync, which the package does not export.
    const real = jest.requireActual(path.join(__dirname, "../../../node_modules/expo-font/build/fontFaceValidation.js")) as { assertValidFontFamilyDefinitions(value: unknown): void; assertValidFontFaces(family: string, faces: unknown): void };
    const definitions = fontFamilies({ ...latin, ...arabic, ...persian, Geist_400Regular_Italic: 9 });
    expect(() => real.assertValidFontFamilyDefinitions(definitions)).not.toThrow();
    for (const entry of definitions) expect(() => real.assertValidFontFaces(entry.fontFamily, entry.fontDefinitions)).not.toThrow();
  });
  test("refuses a file it cannot place", () => {
    expect(() => fontFamilies({ "Inter-Regular": 1 })).toThrow(/not a Virtari font file/);
    expect(() => fontFamilies({ Inter_400Regular: 1 })).toThrow(/not a Virtari font file/);
  });
});

describe("useVirtariFonts", () => {
  test("names no family until its files are loaded, so text starts in the system font", async () => {
    await render(<App files={latin} language="en" />);
    expect(fonts()).toEqual({});
    expect(loading()).toEqual(["Geist", "Geist Mono"]);
    await act(async () => mockLoads.forEach((load) => load.finish()));
    expect(fonts()).toEqual({ sans: "Geist", mono: "Geist Mono" });
  });

  test("the provider draws with the system font first and the family after", async () => {
    function Root() {
      const loaded = useVirtariFonts(latin, "en");
      const { VirtariProvider } = jest.requireActual<typeof import("@virtari-packages/native-core")>("@virtari-packages/native-core");
      return <VirtariProvider theme="light" fonts={loaded}><Probe /></VirtariProvider>;
    }
    const { render: plain } = jest.requireActual<typeof import("@testing-library/react-native")>("@testing-library/react-native");
    await plain(<Root />);
    expect(screen.getByTestId("probe").props.style.fontFamily).toBeUndefined();
    expect(screen.getByTestId("probe")).toHaveStyle({ fontWeight: "600" });
    await act(async () => mockLoads.forEach((load) => load.finish()));
    expect(screen.getByTestId("probe")).toHaveStyle({ fontFamily: "Geist", fontWeight: "600" });
    expect(screen.getByTestId("probe")).toHaveTextContent("Geist Mono");
  });

  test("loads the Arabic files only while the language is Arabic", async () => {
    const all = { ...latin, ...arabic, ...persian };
    await render(<App files={all} language="en" />);
    expect(loading()).toEqual(["Geist", "Geist Mono"]);
    await act(async () => mockLoads.forEach((load) => load.finish()));
    mockLoads.length = 0;

    await screen.rerender(<App files={all} language="ar-EG" />);
    // Geist is loaded, yet the Arabic app does not use it, and Readex Pro is not there yet.
    expect(fonts()).toEqual({ mono: "Geist Mono" });
    expect(loading()).toEqual(["Readex Pro"]);
    await act(async () => mockLoads.forEach((load) => load.finish()));
    expect(fonts()).toEqual({ sans: "Readex Pro", mono: "Geist Mono" });
    expect(mockLoaded.has("Vazirmatn")).toBe(false);
  });

  test("a family the config plugin embedded is there in the first render and is not loaded", async () => {
    mockLoaded.add("Vazirmatn");
    await render(<App files={{}} language="fa" />);
    expect(fonts()).toEqual({ sans: "Vazirmatn" });
    expect(mockLoads).toHaveLength(0);
  });

  test("a failed family stays on the system font and does not hold back the other", async () => {
    const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
    await render(<App files={latin} language="en" />);
    await act(async () => mockLoads.forEach((load) => (load.families[0] === "Geist" ? load.fail() : load.finish())));
    expect(fonts()).toEqual({ mono: "Geist Mono" });
    expect(warn).toHaveBeenCalledWith(expect.stringContaining("Geist"), expect.any(Error));
    warn.mockRestore();
  });
});

test("the package names no font file, so an app ships only the weights it imports", () => {
  const source = readFileSync(path.join(__dirname, "../src/index.ts"), "utf8").replace(/\/\*[\s\S]*?\*\/|\/\/.*$/gm, "");
  expect(source).not.toMatch(/from\s+["']@expo-google-fonts|require\(|import\(|\.(ttf|otf|woff2?)\b/);
  expect([...source.matchAll(/from\s+["']([^"']+)["']/g)].map((match) => match[1])).toEqual(["react", "expo-font"]);
});
