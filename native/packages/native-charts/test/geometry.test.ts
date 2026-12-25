/** @jest-environment react-native-skia/jestEnv.js */
import { sliceAngles } from "../src/DonutChart";
import { heightAt, slopes } from "../src/shapes";
import { niceTicks } from "../src/ticks";
import { tilesOf } from "../src/TreemapChart";
import { valueScale } from "../src/CartesianPlot";
import { fittingHeight } from "../src/ChartFrame";

test("ticks are round and cover the data", () => {
  expect(niceTicks(0, 84_200, 6)).toEqual([0, 20_000, 40_000, 60_000, 80_000, 100_000]);
  const ticks = niceTicks(-12, 42, 6);
  expect(ticks[0]).toBeLessThanOrEqual(-12);
  expect(ticks[ticks.length - 1]).toBeGreaterThanOrEqual(42);
  expect(ticks).toContain(0);
});

test("a fixed end of the value axis stays where it was put", () => {
  expect(valueScale([10, 90], [0, 95]).max).toBe(95);
});

test("the smooth curve passes its points, never overshoots and mirrors", () => {
  const xs = [0, 1, 2, 3];
  const ys = [0, 10, 10, 4];
  xs.forEach((x, i) => expect(heightAt(xs, ys, x)).toBeCloseTo(ys[i]!));
  for (let x = 0; x <= 3; x += 0.05) expect(heightAt(xs, ys, x)).toBeLessThanOrEqual(10 + 1e-9);
  const back = xs.map((x) => 3 - x);
  expect(heightAt(back, ys, 3 - 0.4)).toBeCloseTo(heightAt(xs, ys, 0.4));
  expect(slopes(back, ys).map((m) => -m || 0)).toEqual(slopes(xs, ys).map((m) => m || 0));
});

test("slices fill the circle, and a tiny one can still be seen", () => {
  const angles = sliceAngles([1000, 500, 1], false);
  expect(angles[2]!.end - angles[2]!.start).toBeCloseTo(3);
  expect(angles[2]!.end).toBeCloseTo(358);
  expect(sliceAngles([1, 1], true)[1]!.end).toBeCloseTo(90);
  expect(sliceAngles([5], false)).toEqual([{ start: 0, end: 360 }]);
});

test("tiles keep their gaps and mirror in right to left", () => {
  const data = [{ key: "a", value: 6 }, { key: "b", value: 3 }, { key: "c", value: 1 }];
  const tiles = tilesOf(data, 300, 200, false);
  const mirrored = tilesOf(data, 300, 200, true);
  tiles.forEach((tile, i) => {
    expect(tile.x + tile.width).toBeLessThanOrEqual(300.001);
    expect(mirrored[i]!.x).toBeCloseTo(300 - tile.x - tile.width);
  });
  expect(tiles[0]!.width * tiles[0]!.height).toBeGreaterThan(tiles[1]!.width * tiles[1]!.height);
});

test("a chart without a height is never more than three times as wide as it is high, within limits", () => {
  expect(fittingHeight(320)).toBe(260);
  expect(fittingHeight(780)).toBe(260);
  expect(fittingHeight(1000)).toBe(333);
  expect(fittingHeight(1366)).toBe(416);
});
