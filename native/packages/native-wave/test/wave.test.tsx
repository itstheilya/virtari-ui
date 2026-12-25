/** @jest-environment react-native-skia/jestEnv.js */
import { createRef, type RefObject } from "react";
import { Text } from "react-native";
import { FilterMode, MipmapMode, Skia, TileMode, type SkImage } from "react-native-skia";
import { act, render, screen } from "@virtari-packages/native-test";
import { Wave, useThemeWave, useWave, type PlayWave, type WaveRef } from "../src";
import { bend } from "../src/bend";
import { bandParams, bendUniforms, isOver, ringParams, timeOf, type Course } from "../src/motion";

const mockPhoto = jest.fn(async (): Promise<SkImage> => { throw new Error("No view to photograph"); });
jest.mock("react-native-skia", () => ({
  ...jest.requireActual("react-native-skia/lib/commonjs/mock").Mock((globalThis as { CanvasKit?: unknown }).CanvasKit),
  makeImageFromView: () => mockPhoto(),
}));

const width = 300, height = 600;
// eslint-disable-next-line @typescript-eslint/no-require-imports
const methods = require("@react-native/jest-preset/jest/MockNativeMethods").default as { measureInWindow: jest.Mock };
beforeEach(() => { methods.measureInWindow.mockImplementation((done: (...box: number[]) => void) => done(0, 0, width, height)); mockPhoto.mockClear(); });

const course = (side: number, more: Partial<Course> = {}): Course => ({ side, x: 240, y: 40, lean: side !== 4, box: false, ...more });

/** The alpha that is left of a white picture, at the corners and in the middle. */
function left(of: Course, passed: number, corner = 0) {
  const paper = Skia.Surface.Make(width, height)!;
  paper.getCanvas().drawColor(Skia.Color("white"));
  const picture = paper.makeImageSnapshot().makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None);
  const { size, origin, side, middle, front, soft, outline, round1, band, lean, rim, corner: own } = bendUniforms(of, passed, width, height, corner);
  const surface = Skia.Surface.Make(width, height)!, paint = Skia.Paint();
  paint.setShader(bend()!.makeShaderWithChildren([...size, ...origin, side, middle, front, soft, ...outline, round1, ...band, lean, rim, own], [picture]));
  surface.getCanvas().drawPaint(paint);
  const pixels = surface.makeImageSnapshot().readPixels()!;
  return [[2, 2], [width - 3, 2], [width / 2, height / 2], [2, height - 3], [width - 3, height - 3]].map(([x, y]) => pixels[(y! * width + x!) * 4 + 3]!);
}

test.each([0, 1, 2, 3, 4])("from side %i all of the old content is there at first and none of it when the wave says so", (side) => {
  const each = course(side), time = timeOf(each);
  expect(left(each, 0)).toEqual([255, 255, 255, 255, 255]);
  let over = 0;
  while (over < time && !isOver(each, over, width, height, 0)) over += 10;
  expect(over).toBeLessThan(time * 0.75);
  expect(left(each, over)).toEqual([0, 0, 0, 0, 0]);
});

test("across a box the front takes the shape of the box, so it reaches both far corners together", () => {
  const each = course(4, { x: width / 2, y: height / 2, box: true });
  let over = 0;
  while (!isOver(each, over, width, height, 40)) over += 10;
  const corners = left(each, over - 200, 40);
  expect(corners[2]).toBe(0);
  expect(Math.max(corners[0]!, corners[1]!, corners[3]!, corners[4]!) - Math.min(corners[0]!, corners[1]!, corners[3]!, corners[4]!)).toBeLessThan(3);
});

test("the front comes from its side", () => {
  const at = (side: number) => { const all = left(course(side), 900); return [all[0]! + all[1]!, all[3]! + all[4]!, all[0]! + all[3]!, all[1]! + all[4]!] as const; };
  const [top, bottom] = at(0), [top1, bottom1] = at(1), [, , left2, right2] = at(2), [, , left3, right3] = at(3);
  expect(top).toBeLessThan(bottom);
  expect(top1).toBeGreaterThan(bottom1);
  expect(left2).toBeLessThan(right2);
  expect(left3).toBeGreaterThan(right3);
});

test("in a right-to-left page the color is turned over with the shader, so it stays on the front", () => {
  expect(bandParams(course(2), 900, width, height, true).side).toBe(3);
  expect(bandParams(course(0), 900, width, height, true).at).toBeCloseTo(0.2);
  expect(bandParams(course(0), 900, width, height, false).at).toBeCloseTo(0.8);
  expect(ringParams(course(4), 900, width, height, 20, true).x).toBeCloseTo(0.2);
});

let play: PlayWave, turnTheme: ReturnType<typeof useThemeWave>;
function Inside({ target }: { target?: RefObject<WaveRef | null> }) {
  play = useWave(target);
  turnTheme = useThemeWave();
  return <Text>Content</Text>;
}
const image = (dispose = jest.fn()) => ({ dispose, width: () => width, height: () => height }) as unknown as SkImage;
const canvases = () => screen.getByTestId("wave", { includeHiddenElements: true }).children.length;

test("the picture goes on top first, then the content changes, and the picture is given back once", async () => {
  const steps: string[] = [], dispose = jest.fn();
  mockPhoto.mockImplementationOnce(async () => { steps.push("picture"); return image(dispose); });
  await render(<Wave><Inside /></Wave>, { motion: "full" });
  let whole!: Promise<void>;
  await act(async () => { whole = turnTheme(() => { steps.push("theme"); expect(dispose).not.toHaveBeenCalled(); }); await new Promise((done) => setTimeout(done, 150)); });
  expect(steps).toEqual(["picture", "theme"]);
  await screen.unmount();
  await whole;
  expect(dispose).toHaveBeenCalledTimes(1);
});

test("the content changes once, also when no picture can be taken", async () => {
  const update = jest.fn();
  await render(<Wave><Inside /></Wave>, { motion: "full" });
  await act(async () => { void play({ update }); await new Promise((done) => setTimeout(done, 150)); });
  expect(update).toHaveBeenCalledTimes(1);
});

test("a confirmation takes no picture and changes nothing", async () => {
  await render(<Wave><Inside /></Wave>, { motion: "full" });
  await act(async () => { void play({ palette: "moss" }); await new Promise((done) => setTimeout(done, 80)); });
  expect(mockPhoto).not.toHaveBeenCalled();
});

test("reduced motion and a missing Wave change the content in one step", async () => {
  const update = jest.fn();
  const view = await render(<Wave><Inside /></Wave>, { motion: "reduced" });
  await act(() => play({ update }));
  expect(update).toHaveBeenCalledTimes(1);
  expect(canvases()).toBe(1);
  await view.unmount();
  await render(<Inside />, { motion: "full" });
  await act(() => turnTheme(update));
  expect(update).toHaveBeenCalledTimes(2);
  expect(mockPhoto).not.toHaveBeenCalled();
});

test("a wave can be sent across one box from outside it", async () => {
  const card = createRef<WaveRef>(), update = jest.fn();
  mockPhoto.mockImplementationOnce(async () => image());
  await render(<Wave><Inside target={card} /><Wave ref={card} radius={20}><Text>Card</Text></Wave></Wave>, { motion: "full" });
  const spy = jest.spyOn(card.current!, "play");
  await act(async () => { void play({ update, origin: { x: 10, y: 10 } }); await new Promise((done) => setTimeout(done, 150)); });
  expect(spy).toHaveBeenCalledTimes(1);
  expect(update).toHaveBeenCalledTimes(1);
});
