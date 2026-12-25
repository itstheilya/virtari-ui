import { Platform, processColor } from "react-native";
import { render, screen } from "@virtari-packages/native-test";

// The module as an Android 13 device loads it, with the native side built in.
Platform.OS = "android";
jest.mock("expo", () => ({ ...jest.requireActual("expo"), requireOptionalNativeModule: () => ({ kind: "lens" }), requireNativeView: () => jest.requireActual("react-native").View }));
// eslint-disable-next-line @typescript-eslint/no-require-imports
const { CrystalMaterial } = require("../src/CrystalMaterial") as typeof import("../src/CrystalMaterial");

type Node = { type: string; props: Record<string, unknown>; children: Node[] | null };
const find = (node: Node | null): Node | null => (!node || typeof node !== "object" ? null : node.props?.piece ? node : (node.children ?? []).map(find).find(Boolean) ?? null);
const host = () => find(screen.toJSON() as unknown as Node)!;

const layer = { kind: "liquid", dark: false, radius: 20, tint: "rgba(255, 255, 255, 0.56)", style: { position: "absolute", inset: 0 } } as const;
test.each(["control", "card"] as const)("a %s is the lens over a picture it holds, with its dye and its light", async (piece) => {
  await render(<CrystalMaterial {...layer} piece={piece} dye="rgba(0, 0, 0, 0.5)" interactive />);
  expect(host().props).toMatchObject({ finish: "held", piece, interactive: true, tint: processColor(layer.tint), dye: processColor("rgba(0, 0, 0, 0.5)") });
});

test.each(["bar", "pane", "notice", "sheet"] as const)("a %s is live", async (piece) => {
  await render(<CrystalMaterial {...layer} piece={piece} />);
  expect(host().props).toMatchObject({ piece: piece === "bar" ? "control" : piece });
  expect(host().props.finish).toBeUndefined();
});
