import { Platform, processColor } from "react-native";
import { makeMutable } from "react-native-reanimated";
import { render, screen } from "@virtari-packages/native-test";

// The module as an Android 13 device loads it, with the native side built in.
Platform.OS = "android";
jest.mock("expo", () => ({ ...jest.requireActual("expo"), requireOptionalNativeModule: () => ({ kind: "lens" }), requireNativeView: () => jest.requireActual("react-native").View }));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { CrystalMaterial, LiquidMaterial } = require("../src/LiquidMaterial") as typeof import("../src/LiquidMaterial");
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { AndroidGlassView, androidGlass } = require("../src/AndroidGlass") as typeof import("../src/AndroidGlass");

type Node = { type: string; props: Record<string, unknown>; children: Node[] | null };
const find = (node: Node | null): Node | null => (!node || typeof node !== "object" ? null : node.props?.piece ? node : (node.children ?? []).map(find).find(Boolean) ?? null);
const host = () => find(screen.toJSON() as unknown as Node)!;

test("it reports the lens and draws one native view that takes no touches and is hidden from screen readers", async () => {
  expect(androidGlass).toBe("lens");
  await render(<AndroidGlassView piece="control" dark radius={12} corners={[12, 12, 0, 0]} tint="rgba(24, 23, 29, 0.68)" dye="rgba(119, 34, 242, 0.3)" interactive still style={{ position: "absolute", inset: 0 }} />);
  expect(host()).not.toBeNull();
  expect(host().props).toMatchObject({
    piece: "control", dark: true, radius: 12, corners: [12, 12, 0, 0], interactive: true, still: true,
    tint: processColor("rgba(24, 23, 29, 0.68)"), dye: processColor("rgba(119, 34, 242, 0.3)"),
    pointerEvents: "none", accessible: false, importantForAccessibility: "no-hide-descendants",
  });
});

test("a lens takes its lift from the shared value as an animated prop: no render while it moves", async () => {
  const lift = makeMutable(0);
  let renders = 0;
  function Lens() { renders++; return <AndroidGlassView piece="lens" dark={false} radius={20} tint="transparent" lift={lift} />; }
  await render(<Lens />);
  expect(host().props).toMatchObject({ piece: "lens", pointerEvents: "none" });
  lift.value = 1;
  await new Promise((done) => setTimeout(done, 50));
  expect(renders).toBe(1);
});

const layer = { kind: "liquid", dark: false, radius: 20, tint: "rgba(255, 255, 255, 0.56)", style: { position: "absolute", inset: 0 } } as const;
test.each(["control", "card"] as const)("in crystal glass a %s is the lens over a picture it holds, with its dye and its light", async (piece) => {
  await render(<CrystalMaterial {...layer} piece={piece} dye="rgba(0, 0, 0, 0.5)" interactive />);
  expect(host().props).toMatchObject({ finish: "held", piece, interactive: true, tint: processColor(layer.tint), dye: processColor("rgba(0, 0, 0, 0.5)") });
});

test.each(["bar", "pane", "notice", "sheet"] as const)("a %s is live in both", async (piece) => {
  for (const Material of [CrystalMaterial, LiquidMaterial]) {
    await render(<Material {...layer} piece={piece} />);
    expect(host().props).toMatchObject({ piece: piece === "bar" ? "control" : piece });
    expect(host().props.finish).toBeUndefined();
  }
});
