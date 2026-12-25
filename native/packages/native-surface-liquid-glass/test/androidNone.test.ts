import { Platform } from "react-native";

type Glass = typeof import("../src/AndroidGlass");
const os = Platform.OS;
afterEach(() => { Platform.OS = os; });

function load(platform: typeof Platform.OS, found: unknown): { glass: Glass; asked: number } {
  let glass!: Glass, asked = 0;
  jest.isolateModules(() => {
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    require("react-native").Platform.OS = platform;
    jest.doMock("expo", () => ({ requireOptionalNativeModule: () => (asked++, found), requireNativeView: () => { if (!found) throw new Error("no such view"); return "Glass"; } }));
    // eslint-disable-next-line @typescript-eslint/no-require-imports
    glass = require("../src/AndroidGlass");
  });
  return { glass, asked };
}
const props = { piece: "card", dark: false, radius: 12, tint: "#ffffff" } as const;

test("other systems draw nothing of ours and never ask for the module", () => {
  const { glass, asked } = load("ios", { kind: "lens" });
  expect(asked).toBe(0);
  expect(glass.androidGlass).toBe("none");
  expect(glass.AndroidGlassView(props)).toBeNull();
});

test("Android without the native side (Expo Go, an app not rebuilt) is none, renders nothing and does not throw", () => {
  const { glass, asked } = load("android", null);
  expect(asked).toBe(1);
  expect(glass.androidGlass).toBe("none");
  expect(glass.AndroidGlassView(props)).toBeNull();
});

test("a device the native side turns down (Android 11 and older) is none", () => {
  const { glass } = load("android", { kind: "none" });
  expect(glass.androidGlass).toBe("none");
  expect(glass.AndroidGlassView(props)).toBeNull();
  // Light glass is two shapes, which every device draws.
  expect(glass.androidLight).toBe(true);
  expect(glass.AndroidGlassView({ ...props, finish: "light" })).not.toBeNull();
});
