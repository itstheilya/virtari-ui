import { StyleSheet, View } from "react-native";
import { getAnimatedStyle, makeMutable } from "react-native-reanimated";
import { act, render, screen } from "@virtari-packages/native-test";
import { LiquidLens } from "../src";

type Node = { type: string; props: Record<string, unknown>; children: Node[] | null };
const find = (node: Node | null, testID: string): Node | null => {
  if (!node || typeof node !== "object") return null;
  if (node.props?.testID === testID) return node;
  for (const child of node.children ?? []) { const hit = find(child, testID); if (hit) return hit; }
  return null;
};
/** What the lens draws inside its track. */
const drawn = () => find(screen.toJSON() as unknown as Node, "track")!.children ?? [];
const flat = (style: unknown) => StyleSheet.flatten(style as never) as Record<string, unknown>;
const track = (lift: { value: number }, dark = false) => <View testID="track"><LiquidLens lift={lift} dark={dark} radius={18} style={StyleSheet.absoluteFill} /></View>;

jest.mock("expo-glass-effect", () => ({ ...jest.requireActual("expo-glass-effect"), isLiquidGlassAvailable: () => false }));

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

test("without glass that bends, the lens is drawn: a rim, a split of colours and a shadow, nothing over the labels, nothing at rest", async () => {
  const lift = makeMutable(0);
  await render(track(lift, true));
  expect(drawn()).toHaveLength(1);
  const drop = drawn()[0]!, style = flat(drop.props.style);
  expect(drop.type).toBe("View");
  expect(drop.props).toMatchObject({ pointerEvents: "none", importantForAccessibility: "no-hide-descendants" });
  expect(style).toMatchObject({ opacity: 0, borderRadius: 18 });
  expect(style.boxShadow).toMatch(/^inset 1px 1px .+rgba\(255, 72, 72.+rgba\(72, 128, 255.+, 0px 7px 12px/);
  expect(style).not.toHaveProperty("backgroundColor");
  expect(style).not.toHaveProperty("backdropFilter");

  await act(async () => { lift.value = 1; jest.advanceTimersByTime(50); });
  // The lift moves it on the UI thread: the same element, with another opacity.
  expect((getAnimatedStyle as unknown as (node: unknown) => object)(screen.getByTestId("track").children[0])).toMatchObject({ opacity: 1 });
});
