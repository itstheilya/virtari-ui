/** @jest-environment react-native-skia/jestEnv.js */
import type { SkImage } from "react-native-skia";
import { act, render, screen } from "@virtari-packages/native-test";
import { Text } from "react-native";
import { dripRuns, outline, type MovingEffect, type Side } from "../src/geometry";
import { ThemeTransition, useThemeTransition, type StartThemeTransition } from "../src";

const mockPhoto = jest.fn(async (): Promise<SkImage> => { throw new Error("No view to photograph"); });
jest.mock("react-native-skia", () => ({
  ...jest.requireActual("react-native-skia/lib/commonjs/mock").Mock((globalThis as { CanvasKit?: unknown }).CanvasKit),
  makeImageFromView: () => mockPhoto(),
}));

const effects: MovingEffect[] = ["wave", "drip", "ripple", "circle", "blinds"];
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
