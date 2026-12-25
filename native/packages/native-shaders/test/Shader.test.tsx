/** @jest-environment react-native-skia/jestEnv.js */
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { ThemeScope } from "@virtari-packages/native-core";
import { AppState, PixelRatio, Text, View } from "react-native";
import { makeMutable } from "react-native-reanimated";
import { SHADER_LIMITS, Shader, canvasPlan, mesh, useShaderTouch, type ShaderDefinition, type ShaderProps, type ShaderTouch } from "../src";

/* The frame loop of Reanimated, held so a test can see whether it runs and send it frames. */
const mockFrame = { isActive: false, callbackId: 1, step: (_info: { timestamp: number }) => {}, setActive: (active: boolean) => { mockFrame.isActive = active; } };
/* Where the box is in the window. Reanimated cannot measure under Jest. The window is 750 by 1334 points. */
const mockBox: { at: { pageX: number; pageY: number; width: number; height: number } | null } = { at: null };
jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual("react-native-reanimated"),
  measure: () => mockBox.at && { ...mockBox.at, x: 0, y: 0 },
  useFrameCallback: (step: (info: { timestamp: number }) => void) => { mockFrame.step = step; return mockFrame; },
}));
jest.mock("react-native-worklets", () => ({
  ...jest.requireActual("react-native-worklets"),
  scheduleOnRN: (run: (...args: unknown[]) => void, ...args: unknown[]) => run(...args),
}));

interface Node { type: string; props: Record<string, any>; children?: (Node | string)[] } // eslint-disable-line @typescript-eslint/no-explicit-any
const all = (type: string, node: Node | Node[] | string | null = screen.toJSON() as Node | null, found: Node[] = []): Node[] => {
  if (!node || typeof node === "string") return found;
  if (Array.isArray(node)) { node.forEach((child) => all(type, child, found)); return found; }
  if (node.type === type) found.push(node);
  node.children?.forEach((child) => all(type, child, found));
  return found;
};
const art = () => screen.getByTestId("shader-art", { includeHiddenElements: true });
const flat = (style: unknown): Record<string, any> => Object.assign({}, ...[style].flat(4).filter(Boolean)); // eslint-disable-line @typescript-eslint/no-explicit-any
const uniforms = (): Record<string, any> => all("skShader")[0]!.props.uniforms.value; // eslint-disable-line @typescript-eslint/no-explicit-any
const frames = async (from: number, count: number, gap = 1000 / 60) => act(async () => { for (let index = 0; index < count; index++) mockFrame.step({ timestamp: from + index * gap }); });

/** Reanimated starts to follow a value in the next frame, and `act` does not wait for one. */
const attached = () => act(async () => {
  const frame = new Promise((done) => requestAnimationFrame(done));
  if ("clock" in setTimeout) jest.advanceTimersByTime(1);
  await frame;
});

async function show(props: Partial<ShaderProps> = {}, provider?: Parameters<typeof render>[1], size = { width: 300, height: 200 }) {
  const element = (more: Partial<ShaderProps> = {}) => <Shader shader={mesh} {...props} {...more} />;
  const view = await render(element(), { motion: "full", ...provider });
  await act(async () => art().props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, ...size } } }));
  await attached();
  return { update: (more: Partial<ShaderProps>) => view.rerender(element(more)) };
}

const dots: ShaderDefinition = { ...mesh, name: "dots", kind: "detail", resolution: undefined };
const follower: ShaderDefinition = { ...mesh, name: "follower", input: ["pointer", "trail", "taps"] };
const scroller: ShaderDefinition = { ...mesh, name: "scroller", input: ["scroll"] };
const WINDOW = 1334;

beforeEach(() => {
  mockFrame.isActive = false;
  mockBox.at = { pageX: 0, pageY: 0, width: 300, height: 200 };
  jest.spyOn(PixelRatio, "get").mockReturnValue(3);
});
afterEach(() => jest.restoreAllMocks());

test("is decoration: hidden from screen readers, takes no touches, and shows its content above", async () => {
  await render(<Shader shader={mesh} testID="hero"><Text>Welcome</Text></Shader>);
  expect(screen.getByText("Welcome")).toBeTruthy();
  expect(screen.queryByTestId("shader-art")).toBeNull();
  expect(art().props).toMatchObject({ "aria-hidden": true, accessibilityElementsHidden: true, importantForAccessibility: "no-hide-descendants" });
  expect(flat(art().props.style).pointerEvents).toBe("none");
  // The art comes first, so the content is drawn over it.
  expect(screen.getByTestId("hero").children[0]).toBe(art());
});

test("a string as content becomes text", async () => {
  await render(<Shader shader={mesh}>Welcome</Shader>);
  expect(screen.getByText("Welcome")).toBeTruthy();
});

test("fill lies over its parent and lets every touch through", async () => {
  await render(<Shader shader={mesh} fill testID="back" />);
  expect(flat(screen.getByTestId("back", { includeHiddenElements: true }).props.style)).toMatchObject({ position: "absolute", top: 0, bottom: 0, left: 0, right: 0, pointerEvents: "none" });
});

test("a field is drawn in a small canvas and enlarged to the box", async () => {
  await show();
  const canvas = art().children[0] as unknown as Node;
  const style = flat(canvas.props.style);
  // 0.3 pixels for each point: 90 by 60 pixels, which are 30 by 20 points on this screen.
  expect(style).toMatchObject({ width: 30, height: 20, transformOrigin: "left top" });
  expect(style.transform).toEqual([{ scaleX: 10 }, { scaleY: 10 }]);
  expect(uniforms()).toMatchObject({ u_size: [300, 200], u_density: 0.3 });
  // Inside, one unit is one canvas pixel, which is what the source expects.
  expect(all("skGroup")[0]!.props.transform).toEqual([{ scale: 1 / 3 }]);
});

test("a detail shader takes the density of the screen up to the limit, and less in a box over the budget", () => {
  const phone = { pixelRatio: 3 };
  expect(canvasPlan(300, 200, dots, phone)).toEqual({ width: 600, height: 400, density: SHADER_LIMITS.density });
  expect(canvasPlan(300, 200, dots, { pixelRatio: 1 })).toEqual({ width: 300, height: 200, density: 1 });
  const large = canvasPlan(1000, 1000, dots, phone);
  expect(large.width * large.height).toBeLessThanOrEqual(SHADER_LIMITS.pixels.phone * 1.01);
  expect(canvasPlan(1000, 1000, dots, { pixelRatio: 3, phone: false }).width).toBe(1612);
  // A field never needs the budget, and gets smaller after the device fell behind.
  expect(canvasPlan(1000, 1000, mesh, phone)).toMatchObject({ width: 300, height: 300 });
  expect(canvasPlan(1000, 1000, mesh, { pixelRatio: 3, quality: 0.6 })).toMatchObject({ width: 180 });
  expect(canvasPlan(2, 2, mesh, phone)).toMatchObject({ width: 1, height: 1 });
});

test("colors come from the theme: light, dark and OLED grounds, and the primary hue", async () => {
  const seen: Record<string, Record<string, number[] | number>> = {};
  for (const scheme of ["light", "dark", "dark-oled"] as const) {
    const view = await render(<Shader shader={mesh} />, { theme: scheme });
    await act(async () => art().props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 200 } } }));
    seen[scheme] = { ...uniforms() };
    await view.unmount();
  }
  expect(seen.light!.u_dark).toBe(0);
  expect((seen.light!.u_ground as number[])[0]).toBeGreaterThan(0.9);
  expect(seen.dark!.u_dark).toBe(1);
  expect(seen["dark-oled"]!.u_dark).toBe(1);
  expect((seen["dark-oled"]!.u_ground as number[])[0]).toBeLessThan((seen.dark!.u_ground as number[])[0]!);
  // Light walks down from the ground and dark walks up.
  expect((seen.light!.u_c4 as number[])[0]).toBeLessThan((seen.light!.u_c1 as number[])[0]!);
  expect((seen.dark!.u_c4 as number[])[0]).toBeGreaterThan((seen.dark!.u_c1 as number[])[0]!);
});

test("the brand palette turns with the primary color, and a list of theme colors is used as given", async () => {
  const measure = () => act(async () => art().props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 200 } } }));
  const first = await render(<Shader shader={mesh} />, { colors: { primarySolid: "#2563eb" } });
  await measure();
  const blue = [...uniforms().u_c3];
  await first.unmount();
  await render(<Shader shader={mesh} />, { colors: { primarySolid: "#d92d20" } });
  await measure();
  const red = uniforms().u_c3;
  expect(Math.hypot(red[1], red[2])).toBeCloseTo(Math.hypot(blue[1], blue[2]), 2);
  expect(red[1]).toBeGreaterThan(0.1);
  expect(blue[1]).toBeLessThan(0);
});

test("props reach the shader: strength, scale, angle, seed, time, numbers inside their limits, and the mirror in right-to-left", async () => {
  await show({ strength: "quiet", scale: 2, angle: 90, seed: 3, time: 5, params: { warp: 9, contrast: 0.25 } }, { dir: "rtl" });
  expect(uniforms()).toMatchObject({ u_scale: 2, u_seed: 3, u_time: 5, u_mirror: 1, u_param: [1, 0.25, 0, 0], u_pointer: [0.5, 0.5, 0] });
  expect(uniforms().u_angle).toBeCloseTo(Math.PI / 2);
  expect(uniforms().u_strength).toBeLessThan(0.28);
});

test("moves at about thirty frames a second without a render, from the best still frame", async () => {
  let renders = 0;
  const counted: ShaderDefinition = { ...mesh, get name() { renders++; return "counted"; } };
  await show({ shader: counted });
  expect(mockFrame.isActive).toBe(true);
  expect(uniforms().u_time).toBe(mesh.still);
  const before = renders;
  await frames(1000, 61);
  // One second of display frames at 60 a second: every second one is drawn.
  expect(uniforms().u_time).toBeCloseTo(mesh.still + 1, 1);
  expect(renders).toBe(before);
});

test("speed scales the clock", async () => {
  await show({ speed: 2 });
  await frames(1000, 61);
  expect(uniforms().u_time).toBeCloseTo(mesh.still + 2, 1);
});

test.each<[string, Partial<ShaderProps>, Parameters<typeof render>[1]]>([
  ["still", { motion: "still" }, {}],
  ["hover, which has no pointer on touch", { motion: "hover" }, {}],
  ["paused", { paused: true }, {}],
  ["a held time", { time: 3 }, {}],
  ["speed 0", { speed: 0 }, {}],
  ["reduced motion", {}, { motion: "reduced" }],
])("does not run frames with %s", async (_name, props, provider) => {
  await show(props, provider);
  expect(mockFrame.isActive).toBe(false);
  expect(all("skShader")).toHaveLength(1);
});

test("stops when paused and goes on from the same moment", async () => {
  const view = await show();
  await frames(1000, 31);
  const reached = uniforms().u_time;
  await view.update({ paused: true });
  expect(mockFrame.isActive).toBe(false);
  await view.update({ paused: false });
  expect(mockFrame.isActive).toBe(true);
  // The pause itself is not counted as time.
  await frames(90_000, 1);
  expect(uniforms().u_time).toBe(reached);
});

test("stops while the app is not in front", async () => {
  let report: (state: string) => void = () => {};
  jest.spyOn(AppState, "addEventListener").mockImplementation(((_type: string, listener: (state: string) => void) => { report = listener; return { remove: () => {} }; }) as never);
  await show();
  expect(mockFrame.isActive).toBe(true);
  await act(async () => report("background"));
  expect(mockFrame.isActive).toBe(false);
  await act(async () => report("active"));
  expect(mockFrame.isActive).toBe(true);
});

test("hover moves under a mouse pointer only", async () => {
  await show({ motion: "hover", testID: "box" });
  const box = screen.getByTestId("box");
  await fireEvent(box, "pointerEnter", { nativeEvent: { pointerType: "touch" } });
  expect(mockFrame.isActive).toBe(false);
  await fireEvent(box, "pointerEnter", { nativeEvent: { pointerType: "mouse" } });
  expect(mockFrame.isActive).toBe(true);
  await fireEvent(box, "pointerLeave", { nativeEvent: { pointerType: "mouse" } });
  expect(mockFrame.isActive).toBe(false);
});

test("gives way when frames keep coming late: smaller first, then still", async () => {
  await show();
  const width = () => flat((art().children[0] as unknown as Node).props.style).width;
  expect(width()).toBe(30);
  await frames(1000, 48, 80);
  expect(width()).toBe(18);
  expect(mockFrame.isActive).toBe(true);
  await frames(10_000, 48, 80);
  expect(mockFrame.isActive).toBe(false);
});

test("a function for params is called again on each frame while the image moves, on the UI thread", async () => {
  const warp = makeMutable(0.2);
  await show({ params: () => { "worklet"; return { warp: warp.value }; } });
  expect(uniforms().u_param[0]).toBeCloseTo(0.2);
  warp.value = 0.9;
  await frames(1000, 3);
  expect(uniforms().u_param).toEqual([0.9, 0.5, 0, 0]);
});

test("follows the finger in a shader that reads the pointer, mirrored in right-to-left, and comes to rest", async () => {
  await show({ shader: follower, motion: "still", testID: "box" }, { dir: "rtl" });
  const box = screen.getByTestId("box");
  expect(mockFrame.isActive).toBe(false);
  expect(uniforms()).toMatchObject({ u_pointer: [0.5, 0.5, 0], u_velocity: [0, 0], u_hold: 0, u_tap1: [0.5, 0.5, -1], u_trail6: [0.5, 0.5, 0] });
  await fireEvent(box, "touchStart", { nativeEvent: { pageX: 75, pageY: 150 } });
  expect(mockFrame.isActive).toBe(true);
  await frames(1000, 6);
  // The press is a tap at that place, and the hold spring is on its way.
  expect(uniforms().u_tap1.slice(0, 2)).toEqual([0.75, 0.75]);
  expect(uniforms().u_tap1[2]).toBeGreaterThan(0);
  expect(uniforms().u_hold).toBeGreaterThan(0.1);
  await fireEvent(box, "touchMove", { nativeEvent: { pageX: 150, pageY: 100 } });
  await frames(2000, 4);
  // Towards the reading side, which is the other way on the screen.
  expect(uniforms().u_velocity[0]).toBeLessThan(-0.05);
  await frames(2100, 300);
  const [x, y, there] = uniforms().u_pointer;
  expect(x).toBeCloseTo(0.5, 2);
  expect(y).toBeCloseTo(0.5, 2);
  expect(there).toBeCloseTo(1, 2);
  expect(uniforms().u_hold).toBeCloseTo(1, 2);
  expect(uniforms().u_trail6[0]).toBeCloseTo(0.5, 1);
  // Arrived, the tap has ended, and nothing else moves: the frames stop.
  expect(uniforms().u_tap1[2]).toBe(-1);
  expect(mockFrame.isActive).toBe(false);
  await fireEvent(box, "touchEnd", { nativeEvent: {} });
  expect(mockFrame.isActive).toBe(true);
  await frames(9000, 300);
  expect(uniforms().u_pointer[2]).toBeCloseTo(0, 1);
  expect(uniforms().u_hold).toBeCloseTo(0, 2);
  expect(mockFrame.isActive).toBe(false);
});

test("follows at sixty frames a second while it reacts, and a touch the scroll view takes over ends like a lifted finger", async () => {
  await show({ shader: follower, motion: "still", testID: "box" });
  const box = screen.getByTestId("box");
  await fireEvent(box, "touchStart", { nativeEvent: { pageX: 30, pageY: 20 } });
  await frames(1000, 2);
  const first = uniforms().u_tap1[2];
  await frames(1000 + 2000 / 60, 1);
  // Every display frame is used, not every second one.
  expect(uniforms().u_tap1[2] - first).toBeCloseTo(1 / 60, 3);
  await fireEvent(box, "touchCancel", { nativeEvent: {} });
  await frames(3000, 300);
  expect(uniforms().u_pointer[2]).toBeCloseTo(0, 1);
  expect(mockFrame.isActive).toBe(false);
});

test("never claims a touch, and keeps the handlers the application passed", async () => {
  const seen = jest.fn();
  await show({ shader: follower, motion: "still", testID: "box", onTouchStart: seen });
  const box = screen.getByTestId("box");
  for (const name of ["onStartShouldSetResponder", "onMoveShouldSetResponder", "onStartShouldSetResponderCapture", "onMoveShouldSetResponderCapture", "onResponderGrant"]) expect(box.props[name]).toBeUndefined();
  await fireEvent(box, "touchStart", { nativeEvent: { pageX: 30, pageY: 20 } });
  expect(seen).toHaveBeenCalledTimes(1);
  expect(mockFrame.isActive).toBe(true);
});

test("a mouse moves the pointer without a press, and stays after the button is lifted", async () => {
  await show({ shader: follower, motion: "still", testID: "box" });
  const box = screen.getByTestId("box");
  await fireEvent(box, "pointerMove", { nativeEvent: { pointerType: "mouse", pageX: 150, pageY: 100 } });
  await fireEvent(box, "pointerDown", { nativeEvent: { pointerType: "mouse", pageX: 150, pageY: 100 } });
  await fireEvent(box, "pointerUp", { nativeEvent: { pointerType: "mouse" } });
  await frames(1000, 120);
  expect(uniforms().u_pointer[2]).toBeCloseTo(1, 1);
  expect(uniforms().u_tap1.slice(0, 2)).toEqual([0.5, 0.5]);
  // A finger is reported as a touch, so its pointer events are left out.
  await fireEvent(box, "pointerLeave", { nativeEvent: { pointerType: "touch" } });
  await frames(4000, 60);
  expect(uniforms().u_pointer[2]).toBeCloseTo(1, 1);
  await fireEvent(box, "pointerLeave", { nativeEvent: { pointerType: "mouse" } });
  await frames(6000, 240);
  expect(uniforms().u_pointer[2]).toBeCloseTo(0, 1);
});

test.each<[string, Partial<ShaderProps>, Parameters<typeof render>[1]]>([
  ["a shader without input", { shader: mesh }, {}],
  ["interactive off", { interactive: false }, {}],
  ["reduced motion", {}, { motion: "reduced" }],
  ["paused", { paused: true }, {}],
])("takes no touches with %s, and shows the image at rest", async (_name, props, provider) => {
  await show({ shader: follower, motion: "still", testID: "box", ...props }, provider);
  expect(screen.getByTestId("box", { includeHiddenElements: true }).props.onTouchStart).toBeUndefined();
  expect(uniforms().u_pointer).toEqual([0.5, 0.5, 0]);
  expect(mockFrame.isActive).toBe(false);
});

test("a filled shader follows the touches of its parent through useShaderTouch, and a gesture can feed the same source", async () => {
  let source!: ShaderTouch;
  function Panel() {
    source = useShaderTouch();
    return <View testID="panel" {...source.handlers}><Shader shader={follower} fill touch={source} motion="still" /></View>;
  }
  await render(<Panel />, { motion: "full" });
  await act(async () => art().props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, width: 300, height: 200 } } }));
  await attached();
  mockBox.at = { pageX: 20, pageY: 40, width: 300, height: 200 };
  await fireEvent(screen.getByTestId("panel"), "touchStart", { nativeEvent: { pageX: 20 + 60, pageY: 40 + 50 } });
  await frames(1000, 200);
  expect(uniforms().u_pointer[0]).toBeCloseTo(0.2, 2);
  expect(uniforms().u_pointer[1]).toBeCloseTo(0.25, 2);
  await fireEvent(screen.getByTestId("panel"), "touchEnd", { nativeEvent: {} });
  await frames(5000, 300);
  expect(mockFrame.isActive).toBe(false);
  // What a pan gesture of the application calls from its worklets, with places in the window.
  await act(async () => { source.press(320, 240); source.move(170, 140); });
  await frames(9000, 200);
  expect(uniforms().u_pointer[0]).toBeCloseTo(0.5, 2);
  expect(uniforms().u_tap2.slice(0, 2)).toEqual([1, 1]);
  await act(async () => source.release());
  await frames(14000, 300);
  expect(uniforms().u_pointer[2]).toBeCloseTo(0, 1);
  expect(mockFrame.isActive).toBe(false);
});

test("reads the scroll from its own place in the window: how far through, and how fast", async () => {
  mockBox.at = { pageX: 0, pageY: WINDOW, width: 300, height: 200 };
  await show({ shader: scroller, motion: "still" });
  // It looks at once, and then a few times a second.
  expect(mockFrame.isActive).toBe(true);
  await frames(1000, 2);
  // Just below the window: nothing of it has passed.
  expect(uniforms().u_scroll).toEqual([0, 0]);
  expect(mockFrame.isActive).toBe(false);
  // Twenty points on each frame, which is 1200 a second: half of full speed.
  let top = WINDOW;
  await act(async () => {
    mockFrame.setActive(true);
    for (let index = 0; index < 30; index++) { top -= 20; mockBox.at = { pageX: 0, pageY: top, width: 300, height: 200 }; mockFrame.step({ timestamp: 2000 + index * (1000 / 60) }); }
  });
  expect(uniforms().u_scroll[0]).toBeGreaterThan(0.3);
  expect(uniforms().u_scroll[0]).toBeLessThan(600 / (WINDOW + 200));
  expect(uniforms().u_scroll[1]).toBeCloseTo(0.5, 1);
  // The scroll stops: the place arrives, the speed falls back to rest and the frames end.
  await frames(2500, 300);
  expect(uniforms().u_scroll[0]).toBeCloseTo(600 / (WINDOW + 200), 2);
  expect(uniforms().u_scroll[1]).toBeCloseTo(0, 2);
  expect(mockFrame.isActive).toBe(false);
});

test("with a scroll offset it follows that on the UI thread and measures only at rest", async () => {
  const offset = makeMutable(0);
  mockBox.at = { pageX: 0, pageY: 800, width: 300, height: 200 };
  await show({ shader: scroller, motion: "still", scroll: offset });
  await frames(1000, 2);
  expect(uniforms().u_scroll[0]).toBeCloseTo((WINDOW - 800) / (WINDOW + 200), 3);
  expect(mockFrame.isActive).toBe(false);
  // The measured place is old while the list is dragged. The offset alone moves the image.
  await act(async () => { offset.value = 300; });
  expect(mockFrame.isActive).toBe(true);
  await frames(2000, 12);
  expect(uniforms().u_scroll[0]).toBeGreaterThan(0.45);
  expect(uniforms().u_scroll[1]).toBeGreaterThan(0.02);
  mockBox.at = { pageX: 0, pageY: 500, width: 300, height: 200 };
  await frames(2200, 300);
  expect(uniforms().u_scroll[0]).toBeCloseTo((WINDOW - 500) / (WINDOW + 200), 2);
  expect(mockFrame.isActive).toBe(false);
});

test("stops drawing outside the window and goes on when it comes back", async () => {
  jest.useFakeTimers();
  try {
    mockBox.at = { pageX: 0, pageY: WINDOW + 400, width: 300, height: 200 };
    await show();
    await frames(1000, 31);
    expect(uniforms().u_time).toBe(mesh.still);
    expect(mockFrame.isActive).toBe(false);
    // Asleep, it looks again a few times a second.
    await act(async () => { jest.advanceTimersByTime(260); });
    expect(mockFrame.isActive).toBe(true);
    await frames(2000, 2);
    expect(mockFrame.isActive).toBe(false);
    mockBox.at = { pageX: 0, pageY: 300, width: 300, height: 200 };
    await act(async () => { jest.advanceTimersByTime(260); });
    await frames(3000, 61);
    expect(uniforms().u_time).toBeCloseTo(mesh.still + 1, 1);
    expect(mockFrame.isActive).toBe(true);
    // Beside the window counts too, as a page of a pager.
    mockBox.at = { pageX: 900, pageY: 300, width: 300, height: 200 };
    await frames(5000, 31);
    expect(mockFrame.isActive).toBe(false);
  } finally { jest.useRealTimers(); }
});

test("a still shader never looks where it is", async () => {
  jest.useFakeTimers();
  try {
    await show({ motion: "still" });
    await act(async () => { jest.advanceTimersByTime(2000); });
    expect(mockFrame.isActive).toBe(false);
  } finally { jest.useRealTimers(); }
});

test("a control drives the numbers through a worklet while the image is still and no frame runs", async () => {
  const x = makeMutable(0.2);
  await show({ motion: "still", params: () => { "worklet"; return { warp: x.value }; } });
  expect(mockFrame.isActive).toBe(false);
  await act(async () => { x.value = 0.7; });
  expect(uniforms().u_param[0]).toBeCloseTo(0.7);
  await act(async () => { x.value = 4; });
  expect(uniforms().u_param[0]).toBe(1);
  expect(mockFrame.isActive).toBe(false);
});

test("grain is one separate layer at the density of the screen, and can be turned off", async () => {
  const view = await show();
  const image = all("skImageShader");
  expect(image).toHaveLength(1);
  expect(image[0]!.props).toMatchObject({ tx: "repeat", ty: "repeat" });
  expect(image[0]!.props.image.width()).toBe(128);
  const layer = art().children[1] as unknown as Node;
  expect(flat(layer.props.style).opacity).toBeCloseTo(0.14 * 0.35);
  // It holds no value that changes, so a frame does not draw it again.
  expect(all("skShader", layer)).toHaveLength(0);
  await view.update({ grain: 0 });
  expect(all("skImageShader")).toHaveLength(0);
});

test("fades melt the image and the grain, from the reading side", async () => {
  const view = await show({ fade: "start" });
  const masks = () => all("skFill").filter((fill) => fill.props.blendMode === "dstIn").map((fill) => (fill.children![0] as Node).props);
  expect(masks()).toHaveLength(2);
  expect(masks()[0]).toMatchObject({ start: { x: 0, y: 0 }, end: { x: 90 * 0.45, y: 0 } });
  await view.update({ fade: "edges" });
  expect(masks()).toHaveLength(4);
  await view.update({ fade: "none" });
  expect(masks()).toHaveLength(0);
  await show({ fade: "start" }, { dir: "rtl" });
  expect(masks()[0]).toMatchObject({ start: { x: 90, y: 0 } });
});

test("a shader that does not compile shows a plain gradient of the palette instead of crashing", async () => {
  const error = jest.spyOn(console, "error").mockImplementation(() => {});
  const broken: ShaderDefinition = { ...mesh, name: "broken", source: "vec4 shade(vec2 uv, vec2 p, vec2 px, float t) { return nothing; }" };
  await show({ shader: broken });
  expect(all("skShader")).toHaveLength(0);
  const gradient = all("skLinearGradient")[0]!.props;
  expect(gradient.colors).toHaveLength(3);
  for (const color of gradient.colors) expect(color).toMatch(/^rgb\(\d+, \d+, \d+\)$/);
  expect(mockFrame.isActive).toBe(false);
  expect(error.mock.calls.filter(([message]) => String(message).includes('"broken" did not compile'))).toHaveLength(1);
  // Said once, however often it is shown.
  await show({ shader: broken });
  expect(error.mock.calls.filter(([message]) => String(message).includes('"broken" did not compile'))).toHaveLength(1);
});

test("draws nothing in high contrast, and keeps the content", async () => {
  await render(<ThemeScope highContrast><Shader shader={mesh}><Text>Welcome</Text></Shader></ThemeScope>);
  expect(screen.queryByTestId("shader-art", { includeHiddenElements: true })).toBeNull();
  expect(screen.getByText("Welcome")).toBeTruthy();
});

test("the image is clipped to the radius of the box", async () => {
  await show({ style: { borderRadius: 24 } });
  expect(flat(art().props.style)).toMatchObject({ borderRadius: 24, overflow: "hidden" });
});
