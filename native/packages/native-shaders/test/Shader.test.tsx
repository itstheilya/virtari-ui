/** @jest-environment react-native-skia/jestEnv.js */
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { ThemeScope } from "@virtari-packages/native-core";
import { AppState, PixelRatio, Text } from "react-native";
import { makeMutable } from "react-native-reanimated";
import { SHADER_LIMITS, Shader, canvasPlan, mesh, type ShaderDefinition, type ShaderProps } from "../src";

/* The frame loop of Reanimated, held so a test can see whether it runs and send it frames. */
const mockFrame = { isActive: false, callbackId: 1, step: (_info: { timestamp: number }) => {}, setActive: (active: boolean) => { mockFrame.isActive = active; } };
jest.mock("react-native-reanimated", () => ({
  ...jest.requireActual("react-native-reanimated"),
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

async function show(props: Partial<ShaderProps> = {}, provider?: Parameters<typeof render>[1], size = { width: 300, height: 200 }) {
  const element = (more: Partial<ShaderProps> = {}) => <Shader shader={mesh} {...props} {...more} />;
  const view = await render(element(), { motion: "full", ...provider });
  await act(async () => art().props.onLayout({ nativeEvent: { layout: { x: 0, y: 0, ...size } } }));
  return { update: (more: Partial<ShaderProps>) => view.rerender(element(more)) };
}

const dots: ShaderDefinition = { ...mesh, name: "dots", kind: "detail", resolution: undefined };
const follower: ShaderDefinition = { ...mesh, name: "follower", pointer: true };

beforeEach(() => {
  mockFrame.isActive = false;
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

test("a function for params is called on each frame, on the UI thread", async () => {
  const warp = makeMutable(0.2);
  await show({ params: () => { "worklet"; return { warp: warp.value }; } });
  expect(uniforms().u_param[0]).toBeCloseTo(0.2);
  warp.value = 0.9;
  await frames(1000, 3);
  expect(uniforms().u_param).toEqual([0.9, 0.5, 0, 0]);
});

test("follows the finger in a shader that reads the pointer, mirrored in right-to-left, and comes to rest", async () => {
  await show({ shader: follower, interactive: true, motion: "still", testID: "box" }, { dir: "rtl" });
  const box = screen.getByTestId("box");
  expect(mockFrame.isActive).toBe(false);
  await fireEvent(box, "touchMove", { nativeEvent: { pageX: 75, pageY: 150 } });
  expect(mockFrame.isActive).toBe(true);
  await frames(1000, 240);
  const [x, y, strength] = uniforms().u_pointer;
  expect(x).toBeCloseTo(0.75, 1);
  expect(y).toBeCloseTo(0.75, 1);
  expect(strength).toBeCloseTo(1, 1);
  // Arrived, and nothing else moves: the frames stop.
  expect(mockFrame.isActive).toBe(false);
  await fireEvent(box, "touchEnd", { nativeEvent: {} });
  await frames(9000, 240);
  expect(uniforms().u_pointer[2]).toBeCloseTo(0, 1);
  expect(mockFrame.isActive).toBe(false);
});

test("interactive does nothing in a shader without a pointer", async () => {
  await show({ interactive: true, testID: "box" });
  expect(screen.getByTestId("box").props.onTouchMove).toBeUndefined();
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
