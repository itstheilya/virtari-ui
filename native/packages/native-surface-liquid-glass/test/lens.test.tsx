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

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

/** The system's glass alone, without the drawn drop that stands in for it. */
const glasses = () => drawn().filter((node) => /ExpoGlassEffect/.test(node.type));

test("the system's lens is not there at rest, is made as clear glass when it lifts, and is taken out again", async () => {
  const lift = makeMutable(0);
  const standIn = () => (getAnimatedStyle as unknown as (node: unknown) => { opacity: number })(screen.getByTestId("track").children[0]).opacity;
  await render(track(lift));
  expect(glasses()).toEqual([]);
  expect(standIn()).toBe(0);

  await act(async () => { lift.value = 0.5; jest.advanceTimersByTime(50); });
  // It is mounted without its effect, so that the system can animate the effect in.
  expect(glasses()[0]!.props.glassEffectStyle).toMatchObject({ style: "none" });
  // Until then the drawn drop is seen in its place, so the selection is never gone.
  expect(standIn()).toBeGreaterThan(0.3);
  await act(async () => { jest.advanceTimersByTime(50); });
  expect(glasses()).toHaveLength(1);
  const glass = glasses()[0]!;
  expect(glass.type).toMatch(/ExpoGlassEffect/);
  expect(glass.props).toMatchObject({ glassEffectStyle: { style: "clear", animate: true }, isInteractive: true, colorScheme: "light", pointerEvents: "none", importantForAccessibility: "no-hide-descendants" });
  // Its opacity is never touched, and nothing clips its rim.
  expect(flat(glass.props.style)).toMatchObject({ borderRadius: 18, overflow: "visible" });
  expect(flat(glass.props.style)).not.toHaveProperty("opacity");

  await act(async () => { lift.value = 1; jest.advanceTimersByTime(300); });
  expect(standIn()).toBe(0);
  expect(glasses()).toHaveLength(1);

  await act(async () => { lift.value = 0; jest.advanceTimersByTime(20); });
  expect(glasses()[0]!.props.glassEffectStyle).toMatchObject({ style: "none", animate: true });
  await act(async () => { jest.advanceTimersByTime(400); });
  expect(glasses()).toEqual([]);
});
