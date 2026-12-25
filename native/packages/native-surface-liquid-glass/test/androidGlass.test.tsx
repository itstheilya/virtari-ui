import { Platform, processColor } from "react-native";
import { makeMutable } from "react-native-reanimated";
import { glassTint } from "../src/color";
import { render, screen } from "@virtari-packages/native-test";

// The module as an Android 13 device loads it, with the native side built in.
Platform.OS = "android";
jest.mock("expo", () => ({ ...jest.requireActual("expo"), requireOptionalNativeModule: () => ({ kind: "lens" }), requireNativeView: () => jest.requireActual("react-native").View }));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { HybridMaterial, LiquidMaterial } = require("../src/LiquidMaterial") as typeof import("../src/LiquidMaterial");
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
test.each([["control", "light"], ["card", "light"], ["bar", "frost"], ["pane", "frost"], ["notice", "frost"], ["sheet", "frost"]] as const)("in the hybrid a %s is %s glass", async (piece, finish) => {
  await render(<HybridMaterial {...layer} piece={piece} />);
  expect(host().props).toMatchObject({ finish, piece: piece === "bar" ? "control" : piece, tint: processColor(layer.tint) });
});

test("light glass carries the dye in its tint, and full glass has no finish", async () => {
  await render(<HybridMaterial {...layer} piece="control" dye="rgba(0, 0, 0, 0.5)" />);
  expect(host().props).toMatchObject({ finish: "light", tint: processColor(glassTint(layer.tint, null, "rgba(0, 0, 0, 0.5)")) });
  await render(<LiquidMaterial {...layer} piece="bar" />);
  expect(host().props).toMatchObject({ piece: "control" });
  expect(host().props.finish).toBeUndefined();
});
