import { Text, View, type ViewProps } from "react-native";
import { act, render, screen } from "@virtari-packages/native-test";
import { tonal, tonalSurfaces, type GlassLensProps, type SurfaceMode } from "@virtari-packages/native-core";
import { Pressable } from "@virtari-packages/native-primitives";
import { TravelDrop, useTravel, type Travel, type TravelOptions } from "../src";

/* The pan gesture is driven by hand: its callbacks are the hook's whole behaviour. */
type Callbacks = Record<string, (event: Record<string, unknown>) => void>;
let pan: Callbacks = {};
jest.mock("react-native-gesture-handler", () => {
  const actual = jest.requireActual("react-native-gesture-handler");
  return {
    ...actual,
    GestureStateManager: { fail: jest.fn(), activate: jest.fn() },
    usePanGesture: (config: Callbacks) => { pan = config; return actual.usePanGesture(config); },
  };
});

const Lens = ({ style }: GlassLensProps) => <View testID="lens" style={style} />;
/** A stand-in for the liquid glass mode: a lens, and a navigation material that is not solid. */
const lensMode: SurfaceMode = {
  name: "liquid-glass",
  lens: Lens,
  table: (scheme, neutral) => { const table = tonalSurfaces(scheme, neutral); return { ...table, navigation: { ...table.navigation, kind: "liquid" } }; },
};

let travel: Travel;
function Row({ onSelect = () => {}, value = "a", ...options }: Partial<TravelOptions> & ViewProps) {
  travel = useTravel({ value, onSelect, ...options });
  return (
    <View>
      {["a", "b", "c"].map((id) => <Pressable key={id} accessibilityRole="button" onLayout={travel.onItemLayout(id)} onPress={travel.onItemPress(id)}><Text>{id}</Text></Pressable>)}
      <TravelDrop travel={travel} radius={8} />
    </View>
  );
}

const vertical = (options: Partial<TravelOptions>) => options.orientation === "vertical";
async function mount(options: Partial<TravelOptions> = {}, provider: Parameters<typeof render>[1] = { motion: "full", surfaceStyle: lensMode }) {
  const view = await render(<Row {...options} />, provider);
  // Three items of 100 by 40, in a row or a column.
  await act(async () => {
    ["a", "b", "c"].forEach((id, i) => travel.onItemLayout(id)({ nativeEvent: { layout: vertical(options) ? { x: 0, y: i * 40, width: 100, height: 40 } : { x: i * 100, y: 0, width: 100, height: 40 } } } as never));
  });
  return view;
}
const wait = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
const touch = (x: number, y: number) => ({ changedTouches: [{ x, y }], handlerTag: 1 });
const lift = () => travel.lift.value;

beforeEach(() => { jest.useFakeTimers(); });
afterEach(() => { jest.useRealTimers(); });

test("lift rises while the selection is held and goes back when it is let go", async () => {
  await mount();
  expect(lift()).toBe(0);
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); });
  await wait(600);
  expect(lift()).toBeCloseTo(1, 2);
  await act(async () => { pan.onFinalize!({ x: 50, y: 20, canceled: false }); });
  await wait(900);
  expect(lift()).toBeCloseTo(0, 2);
});

test("a drag keeps it up until the selection has landed, and chooses the item it was dropped on", async () => {
  const onSelect = jest.fn();
  await mount({ onSelect });
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 160, y: 20 }); });
  await wait(500);
  expect(lift()).toBeCloseTo(1, 2);
  expect(travel.hot).toBe("b");
  expect(travel.shape.x.value).toBeCloseTo(160, 0);
  await act(async () => { pan.onDeactivate!({ velocityX: 0, velocityY: 0 }); pan.onFinalize!({ x: 160, y: 20, canceled: false }); });
  await wait(50);
  expect(onSelect).toHaveBeenCalledWith("b");
  await wait(1500);
  expect(lift()).toBeCloseTo(0, 2);
  expect(travel.hot).toBeNull();
});

test("a cancelled drag goes back, and lift with it", async () => {
  const onSelect = jest.fn();
  await mount({ onSelect });
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 260, y: 20 }); });
  await wait(400);
  await act(async () => { pan.onDeactivate!({ velocityX: 0, velocityY: 0 }); pan.onFinalize!({ x: 260, y: 20, canceled: true }); });
  await wait(1500);
  expect(onSelect).not.toHaveBeenCalled();
  expect(travel.shape.x.value).toBeCloseTo(50, 0);
  expect(lift()).toBeCloseTo(0, 2);
});

test("a press sends it off lifted, the label changes when the lens is over it, and it lands flat", async () => {
  function Owner() { const [value, setValue] = require("react").useState("a"); return <Row value={value} onSelect={setValue} />; }
  await render(<Owner />, { motion: "full", surfaceStyle: lensMode });
  await act(async () => { ["a", "b", "c"].forEach((id, i) => travel.onItemLayout(id)({ nativeEvent: { layout: { x: i * 100, y: 0, width: 100, height: 40 } } } as never)); });
  await act(async () => { travel.onItemPress("c")(); });
  // The old label stays lit until the lens has left it.
  expect(travel.hot).toBe("a");
  await wait(120);
  expect(lift()).toBeGreaterThan(0.3);
  await wait(2000);
  expect(travel.shape.x.value).toBeCloseTo(250, 0);
  expect(lift()).toBeCloseTo(0, 2);
  expect(travel.hot).toBeNull();
});

test("a drag that starts while it is on its way picks it up where it is", async () => {
  function Owner() { const [value, setValue] = require("react").useState("a"); return <Row value={value} onSelect={setValue} />; }
  await render(<Owner />, { motion: "full", surfaceStyle: lensMode });
  await act(async () => { ["a", "b", "c"].forEach((id, i) => travel.onItemLayout(id)({ nativeEvent: { layout: { x: i * 100, y: 0, width: 100, height: 40 } } } as never)); });
  await act(async () => { travel.onItemPress("c")(); });
  await wait(100);
  const at = travel.shape.x.value;
  expect(at).toBeGreaterThan(55);
  expect(at).toBeLessThan(245);
  await act(async () => { pan.onTouchesDown!(touch(at, 20)); pan.onActivate!({}); pan.onUpdate!({ x: at, y: 20 }); });
  await wait(16);
  expect(Math.abs(travel.shape.x.value - at)).toBeLessThan(30);
  await act(async () => { pan.onDeactivate!({ velocityX: 0, velocityY: 0 }); pan.onFinalize!({ x: at, y: 20, canceled: true }); });
  await wait(1500);
});

test("a finger resting on another item draws the lens over to it", async () => {
  await mount();
  await act(async () => { pan.onTouchesDown!(touch(250, 20)); });
  await wait(50);
  expect(lift()).toBe(0);
  await wait(700);
  expect(lift()).toBeCloseTo(1, 2);
  expect(travel.shape.x.value).toBeCloseTo(250, 0);
  // Nothing was chosen: it goes back to the selection.
  await act(async () => { pan.onFinalize!({ x: 250, y: 20, canceled: false }); });
  await wait(2000);
  expect(travel.shape.x.value).toBeCloseTo(50, 0);
  expect(lift()).toBeCloseTo(0, 2);
});

test("in a row that scrolls, a finger that moves on before the lens came is left to the scroll view", async () => {
  const { GestureStateManager } = jest.requireMock("react-native-gesture-handler");
  GestureStateManager.fail.mockClear();
  await mount({ scrolls: true });
  await act(async () => { pan.onTouchesDown!(touch(250, 20)); pan.onTouchesMove!(touch(262, 20)); });
  expect(GestureStateManager.fail).toHaveBeenCalled();
  await wait(600);
  expect(lift()).toBe(0);
});

test("a column drags along its own axis", async () => {
  const onSelect = jest.fn();
  await mount({ orientation: "vertical", onSelect });
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 50, y: 100 }); });
  await wait(500);
  expect(travel.shape.y.value).toBeCloseTo(100, 0);
  expect(lift()).toBeCloseTo(1, 2);
  await act(async () => { pan.onDeactivate!({ velocityX: 0, velocityY: 0 }); pan.onFinalize!({ x: 50, y: 100, canceled: false }); });
  await wait(1500);
  expect(onSelect).toHaveBeenCalledWith("c");
});

test("reduced motion keeps lift at 0 and draws no lens", async () => {
  await mount({}, { motion: "reduced", surfaceStyle: lensMode });
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 160, y: 20 }); });
  await wait(500);
  expect(lift()).toBe(0);
  expect(travel.lensed).toBe(false);
  expect(screen.queryByTestId("lens")).toBeNull();
});

test("a mode without a lens renders no drop, and the label follows only a drag", async () => {
  await mount({}, { motion: "full", surfaceStyle: tonal });
  expect(screen.queryByTestId("lens")).toBeNull();
  expect(travel.lensed).toBe(false);
  await act(async () => { travel.onItemPress("b")(); });
  expect(travel.hot).toBeNull();
  // A finger on another item is not waited for: the gesture fails at once.
  const { GestureStateManager } = jest.requireMock("react-native-gesture-handler");
  GestureStateManager.fail.mockClear();
  await act(async () => { pan.onTouchesDown!(touch(250, 20)); });
  expect(GestureStateManager.fail).toHaveBeenCalled();
});

test("the lens is there, takes no touches and is hidden from screen readers", async () => {
  await mount();
  const lens = screen.getByTestId("lens", { includeHiddenElements: true });
  expect(screen.queryByTestId("lens")).toBeNull();
  let layer = lens.parent;
  while (layer && layer.props.pointerEvents !== "none") layer = layer.parent;
  expect(layer?.props.importantForAccessibility).toBe("no-hide-descendants");
});

test("lens: false keeps a selection flat in a mode with a lens", async () => {
  await mount({ lens: false });
  expect(travel.lensed).toBe(false);
  expect(screen.queryByTestId("lens", { includeHiddenElements: true })).toBeNull();
});

test("a second finger does not move where a drag is measured from", async () => {
  await mount();
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 160, y: 20 }); });
  await wait(500);
  const { GestureStateManager } = jest.requireMock("react-native-gesture-handler");
  GestureStateManager.fail.mockClear();
  // It lands on another item, then far off the track.
  await act(async () => { pan.onTouchesDown!({ ...touch(250, 20), numberOfTouches: 2 }); pan.onTouchesDown!({ ...touch(250, 400), numberOfTouches: 2 }); pan.onUpdate!({ x: 160, y: 20 }); });
  await wait(500);
  expect(GestureStateManager.fail).not.toHaveBeenCalled();
  expect(travel.shape.x.value).toBeCloseTo(160, 0);
  expect(travel.hot).toBe("b");
});

test("without a lens no spring runs for lift", async () => {
  await mount({}, { motion: "full", surfaceStyle: tonal });
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 160, y: 20 }); });
  await wait(300);
  expect(lift()).toBe(0);
});

test("a selection whose item is gone is not left on its way, so the lens comes down", async () => {
  const view = await mount();
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 160, y: 20 }); });
  await wait(300);
  await act(async () => { pan.onDeactivate!({ velocityX: 0, velocityY: 0 }); pan.onFinalize!({ x: 160, y: 20, canceled: true }); travel.removeItem("a"); });
  await view.rerender(<Row value="gone" />);
  await wait(1500);
  expect(lift()).toBeCloseTo(0, 2);
});

test("held by its edge it is still on its own item: the item under its middle counts, not the one under the finger", async () => {
  const onSelect = jest.fn();
  await mount({ onSelect });
  // Taken 5 points from its right edge and moved 10: the finger is over b, the selection is not.
  await act(async () => { pan.onTouchesDown!(touch(95, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 105, y: 20 }); });
  await wait(300);
  expect(travel.shape.x.value).toBeCloseTo(60, 0);
  expect(travel.hot).toBe("a");
  await act(async () => { pan.onUpdate!({ x: 150, y: 20 }); });
  await wait(300);
  expect(travel.hot).toBe("b");
  await act(async () => { pan.onDeactivate!({ velocityX: 0, velocityY: 0 }); pan.onFinalize!({ x: 150, y: 20, canceled: false }); });
  await wait(50);
  expect(onSelect).toHaveBeenCalledWith("b");
});

test("a slanted scroll that starts on the selection is not a drag", async () => {
  const { GestureStateManager: state } = jest.requireMock("react-native-gesture-handler");
  state.activate.mockClear(); state.fail.mockClear();
  await mount();
  await act(async () => { pan.onTouchesDown!(touch(50, 20)); pan.onTouchesMove!(touch(56, 28)); });
  expect(state.activate).not.toHaveBeenCalled();
  await act(async () => { pan.onTouchesMove!(touch(58, 34)); });
  expect(state.fail).toHaveBeenCalledTimes(1);
});

test("a finger that moves on as the lens comes to its item does not yank it over", async () => {
  await mount();
  await act(async () => { pan.onTouchesDown!(touch(250, 20)); });
  await wait(120);
  await act(async () => { pan.onTouchesMove!(touch(244, 20)); pan.onActivate!({}); pan.onUpdate!({ x: 244, y: 20 }); });
  await wait(34);
  expect(travel.shape.x.value).toBeLessThan(200);
  await wait(900);
  expect(travel.shape.x.value).toBeCloseTo(244, 0);
});

test.each([["with a lens", { motion: "full", surfaceStyle: lensMode }], ["without one", { motion: "full" }]] as const)("a label counts as on the fill only while the resting fill is under it, %s", async (_, provider) => {
  const view = await mount({ solid: true }, provider);
  const grounds = () => ["a", "b", "c"].map((id) => travel.ground(id));
  await wait(50);
  expect(grounds()).toEqual(["fill", "page", "page"]);
  const seen = new Set<string>();
  await act(async () => { travel.onItemPress("c")(); });
  await view.rerender(<Row solid value="c" />);
  for (let i = 0; i < 100; i++) {
    const { x } = travel.shape;
    // No label takes the color of the fill while the fill is far from it.
    if (x.value < 200) expect(travel.ground("c")).not.toBe("fill");
    seen.add(travel.ground("c"));
    await wait(16);
  }
  expect(seen).toContain("page");
  expect(grounds()).toEqual(["page", "page", "fill"]);
});

test("a selection whose item was laid out anew at the same moment is not stretched by the jump", async () => {
  const view = await mount();
  await act(async () => { travel.onItemPress("b")(); });
  await view.rerender(<Row value="b" />);
  await act(async () => { travel.onItemLayout("b")({ nativeEvent: { layout: { x: 0, y: 0, width: 100, height: 40 } } } as never); });
  await wait(1500);
  expect(travel.shape.x.value).toBeCloseTo(50, 0);
  expect(travel.shape.flex.value).toBeCloseTo(0, 2);
});
