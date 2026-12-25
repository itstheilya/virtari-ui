/** @jest-environment react-native-skia/jestEnv.js */
import { FilterMode, MipmapMode, Skia, TileMode, type SkImage } from "react-native-skia";
import { act, render, screen } from "@virtari-packages/native-test";
import { Text } from "react-native";
import { dripRuns, outline, type MovingEffect, type Side } from "../src/geometry";
import { refraction, sideIndex } from "../src/refraction";
import { ThemeTransition, useThemeTransition, type StartThemeTransition } from "../src";

const mockPhoto = jest.fn(async (): Promise<SkImage> => { throw new Error("No view to photograph"); });
jest.mock("react-native-skia", () => ({
  ...jest.requireActual("react-native-skia/lib/commonjs/mock").Mock((globalThis as { CanvasKit?: unknown }).CanvasKit),
  makeImageFromView: () => mockPhoto(),
}));

const effects: MovingEffect[] = ["wave", "drip", "ripple", "circle", "blinds", "water", "droplet"];
const sides: Side[] = ["top", "bottom", "left", "right"];
const width = 390, height = 844;

test.each(effects.flatMap((effect) => sides.map((side) => [effect, side] as const)))("%s from the %s starts closed and ends open", (effect, side) => {
  const scene = { effect, side, width, height, x: 350, y: 60 };
  const runs = dripRuns(side === "top" || side === "bottom" ? width : height);
  const spots = [[1, 1], [width - 1, 1], [1, height - 1], [width - 1, height - 1], [width / 2, height / 2], [120, 700]] as const;
  const open = (progress: number, behind: number) => spots.filter(([x, y]) => outline(scene, runs, progress, behind).contains(x, y)).length;
  expect(open(0, 0)).toBe(0);
  expect(open(1, 1)).toBe(spots.length);
  // The page never runs ahead of its ribbon.
  for (const progress of [0.2, 0.5, 0.8]) expect(open(progress, 1)).toBeLessThanOrEqual(open(progress, 0));
});

test("the theme changes once, also when no picture can be taken", async () => {
  let start!: StartThemeTransition;
  const update = jest.fn();
  const Inside = () => { start = useThemeTransition({ effect: "wave" }); return <Text>App</Text>; };
  await render(<ThemeTransition><Inside /></ThemeTransition>, { motion: "full" });
  await act(async () => { await start(update); });
  expect(update).toHaveBeenCalledTimes(1);
  expect(screen.getByText("App")).toBeTruthy();
});

test("the picture goes on top first, then the theme changes, then the picture opens and goes", async () => {
  const dispose = jest.fn(), steps: string[] = [];
  const image = { dispose, width: () => width, height: () => height } as unknown as SkImage;
  mockPhoto.mockImplementationOnce(async () => { steps.push("picture"); return image; });
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const methods = require("@react-native/jest-preset/jest/MockNativeMethods").default as { measureInWindow: jest.Mock };
  methods.measureInWindow.mockImplementation((done: (...box: number[]) => void) => done(0, 0, width, height));
  let start!: StartThemeTransition;
  const Inside = () => { start = useThemeTransition({ effect: "ripple", duration: 40 }); return null; };
  await render(<ThemeTransition><Inside /></ThemeTransition>, { motion: "full" });
  await act(async () => { await start(() => { steps.push("theme"); expect(dispose).not.toHaveBeenCalled(); }); await new Promise((done) => setTimeout(done, 100)); });
  expect(steps).toEqual(["picture", "theme"]);
  expect(dispose).toHaveBeenCalledTimes(1);
});

test.each([["water", "top"], ["water", "bottom"], ["water", "left"], ["water", "right"], ["droplet", "top"]] as const)("the %s shader from the %s keeps the picture ahead of the edge and drops it behind", (effect, side) => {
  const shader = refraction()!;
  expect(shader).toBeTruthy();
  const paper = Skia.Surface.Make(width, height)!;
  paper.getCanvas().drawColor(Skia.Color("white"));
  const picture = paper.makeImageSnapshot().makeShaderOptions(TileMode.Clamp, TileMode.Clamp, FilterMode.Linear, MipmapMode.None);
  const alphaAt = (progress: number) => {
    const surface = Skia.Surface.Make(width, height)!, paint = Skia.Paint();
    paint.setShader(shader.makeShaderWithChildren([width, height, 0, 0, progress, sideIndex(effect, side)], [picture]));
    surface.getCanvas().drawPaint(paint);
    const pixels = surface.makeImageSnapshot().readPixels()!;
    return [[2, 2], [width - 3, height - 3], [width / 2, height / 2]].map(([x, y]) => pixels[(Math.round(y!) * width + Math.round(x!)) * 4 + 3]);
  };
  expect(alphaAt(0)).toEqual([255, 255, 255]);
  expect(alphaAt(1)).toEqual([0, 0, 0]);
  expect(new Set(alphaAt(0.5)).size).toBeGreaterThan(1);
});
