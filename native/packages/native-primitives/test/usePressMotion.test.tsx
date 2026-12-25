import { View } from "react-native";
import { act, render } from "@virtari-packages/native-test";
import { LIQUID_PRESS, usePressMotion, type PressMotion, type PressMotionOptions } from "../src";
import { pressPose } from "../src/usePressMotion";

let motion: PressMotion;
function Body(options: PressMotionOptions) {
  motion = usePressMotion(options);
  return <View />;
}
const at = (pageX: number, pageY: number) => ({ nativeEvent: { pageX, pageY }, currentTarget: null }) as never;
const box = (left: number, top: number, width: number, height: number) => ({ left, top, width, height });
const settle = (ms = 3000) => act(async () => { jest.advanceTimersByTime(ms); });

beforeEach(() => jest.useFakeTimers());
afterEach(() => jest.useRealTimers());

test("a press gives to its scale and springs back to rest", async () => {
  await render(<Body to={0.96} />);
  motion.measure(120, 44);
  motion.down(at(30, 20));
  await settle();
  expect(motion.shape.size.value).toBeCloseTo(0.96, 3);
  motion.up();
  await settle();
  expect(motion.shape.size.value).toBeCloseTo(1, 3);
});

test("glass swells under a press, by six points a side at most", async () => {
  await render(<Body to={0.96} swell />);
  motion.measure(60, 44);
  motion.down(at(30, 20));
  await settle();
  expect(motion.shape.size.value).toBeCloseTo(LIQUID_PRESS.swell, 3);
  motion.up();
  motion.measure(400, 44);
  motion.down(at(30, 20));
  await settle();
  expect(motion.shape.size.value).toBeCloseTo(1 + 12 / 400, 3);
});

test("a held finger pulls a small control from the press point, never past its reach, and it swings back", async () => {
  await render(<Body pull />);
  motion.measure(60, 44);
  motion.down(at(30, 20), box(0, 0, 60, 44));
  motion.move(at(40, 20));
  await settle();
  const near = motion.shape.tx.value;
  expect(near).toBeGreaterThan(3);
  expect(near).toBeLessThan(10);
  motion.move(at(5000, -5000));
  await settle();
  const reach = LIQUID_PRESS.smallReach + LIQUID_PRESS.smallReachPerPx * 60;
  expect(motion.shape.tx.value).toBeLessThan(reach);
  expect(motion.shape.tx.value).toBeGreaterThan(reach * 0.9);
  expect(motion.shape.ty.value).toBeGreaterThan(-reach);
  motion.up();
  await settle();
  expect(motion.shape.tx.value).toBeCloseTo(0, 2);
  expect(motion.shape.ty.value).toBeCloseTo(0, 2);
});

test("a larger control moves only once the finger is past its edge", async () => {
  await render(<Body pull />);
  motion.measure(200, 48);
  motion.down(at(120, 124), box(20, 100, 200, 48));
  motion.move(at(200, 130));
  await settle();
  expect(motion.shape.tx.value).toBe(0);
  expect(motion.shape.ty.value).toBe(0);
  motion.move(at(240, 130));
  await settle();
  expect(motion.shape.tx.value).toBeGreaterThan(5);
  expect(motion.shape.tx.value).toBeLessThan(LIQUID_PRESS.reachMax);
});

test("a move with no finger down, or without `pull`, moves nothing", async () => {
  await render(<Body pull />);
  motion.measure(60, 44);
  motion.move(at(90, 20));
  await settle();
  expect(motion.shape.tx.value).toBe(0);
  await render(<Body to={0.96} />);
  motion.measure(60, 44);
  motion.down(at(30, 20));
  motion.move(at(90, 20));
  await settle();
  expect(motion.shape.tx.value).toBe(0);
});

test("reduced motion: no give, no swell, no pull, no pulse", async () => {
  await render(<Body to={0.96} swell pull reduced />);
  motion.measure(60, 44);
  motion.down(at(30, 20));
  motion.move(at(90, 60));
  motion.pulse();
  await settle();
  const { size, tx, ty, gx, gy } = motion.shape;
  expect([size.value, tx.value, ty.value, gx.value, gy.value]).toEqual([1, 0, 0, 0, 0]);
});

test("a pulse swells and lets go", async () => {
  await render(<Body />);
  motion.measure(120, 44);
  motion.pulse();
  await settle(LIQUID_PRESS.pulseHold - 20);
  expect(motion.shape.gx.value).toBeGreaterThan(1);
  await settle();
  expect(motion.shape.gx.value).toBeCloseTo(0, 2);
  expect(motion.shape.gy.value).toBeCloseTo(0, 2);
});

test("a pull stretches the body along its way and thins it across, within the limit", () => {
  expect(pressPose(1, 0, 0, 0, 0, 120, 44)).toEqual({ sx: 1, sy: 1 });
  const pulled = pressPose(1, 0, 0, 8, 0, 60, 44);
  expect(pulled.sx).toBeGreaterThan(1);
  expect(pulled.sy).toBeLessThan(1);
  expect(pressPose(1, 0, 0, 500, 0, 60, 44).sx).toBeCloseTo(1 + LIQUID_PRESS.smallStretchMax, 5);
  expect(pressPose(1, 0, 0, 500, 0, 200, 44).sx).toBeCloseTo(1 + LIQUID_PRESS.stretchMax, 5);
  // Before it is measured nothing divides by zero.
  expect(pressPose(0.96, 1, 1, 4, 4, 0, 0)).toEqual({ sx: 0.96, sy: 0.96 });
});

test("a pulled control swings back on the web's spring: half a second, damped 0.58", async () => {
  expect(LIQUID_PRESS.release.omega).toBeCloseTo(12.57, 2);
  expect(LIQUID_PRESS.release.zeta).toBe(0.58);
  await render(<Body pull />);
  motion.measure(60, 44);
  motion.down(at(30, 20), box(0, 0, 60, 44));
  motion.move(at(5000, 20));
  await settle();
  const pulled = motion.shape.tx.value;
  motion.up();
  // A quarter of its period in: about half way back. The faster token spring would be nearly home.
  await settle(125);
  expect(motion.shape.tx.value / pulled).toBeGreaterThan(0.35);
  expect(motion.shape.tx.value / pulled).toBeLessThan(0.75);
});
