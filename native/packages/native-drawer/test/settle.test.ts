import { pickSnap, resolveSnaps, type SettleInput } from "../src/settle";

const base: SettleInput = { size: 600, start: 1, velocity: 0, snaps: [300, 600], behavior: "staged", closeThreshold: 0.5, velocityThreshold: 0.5, dismissible: true };
const pick = (input: Partial<SettleInput>) => pickSnap({ ...base, ...input });

test("a small move goes back, a clear one goes to the next height", () => {
  expect(pick({ size: 580 })).toBe(1);
  expect(pick({ size: 480 })).toBe(0);
  expect(pick({ start: 0, size: 320 })).toBe(0);
  expect(pick({ start: 0, size: 420 })).toBe(1);
});

test("a flick moves one stage at a time and closes from the lowest", () => {
  expect(pick({ size: 560, velocity: -3 })).toBe(0);
  expect(pick({ start: 0, size: 280, velocity: -0.8 })).toBe(-1);
  expect(pick({ start: 0, size: 310, velocity: 0.7 })).toBe(1);
});

test("a slow drag closes past the threshold only, and never when it may not close", () => {
  expect(pick({ start: 0, size: 200 })).toBe(0);
  expect(pick({ start: 0, size: 140 })).toBe(-1);
  expect(pick({ start: 0, size: 140, dismissible: false })).toBe(0);
  expect(pick({ start: 0, size: 280, velocity: -3, dismissible: false })).toBe(0);
});

test("closest may skip stages", () => {
  const snaps = [200, 400, 700];
  expect(pick({ snaps, start: 2, size: 230, behavior: "closest" })).toBe(0);
});

test("snap points are shares or points, sorted, without near duplicates", () => {
  expect(resolveSnaps([1, 120, 0.5], 800).map((entry) => entry.size)).toEqual([120, 400, 800]);
  expect(resolveSnaps([0.5, 400, 2000], 800).map((entry) => entry.size)).toEqual([400, 800]);
  expect(resolveSnaps(undefined, 500)).toEqual([{ value: 1, size: 500 }]);
});
