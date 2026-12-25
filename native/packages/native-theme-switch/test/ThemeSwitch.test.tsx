import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { ThemeSwitch, type ThemeSwitchLook } from "../src";
import { bitten } from "../src/looks";

const LOOKS: ThemeSwitchLook[] = ["sky", "pill", "dial", "morph", "eclipse", "horizon", "bulb", "coin", "liquid"];

test.each(LOOKS)("%s is a named switch that toggles", async (look) => {
  const onCheckedChange = jest.fn();
  await render(<ThemeSwitch look={look} onCheckedChange={onCheckedChange} />);
  await fireEvent.press(screen.getByRole("switch", { name: "Dark mode", checked: false }));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("switch", { checked: true })).toBeTruthy();
});

test("the change waits for the transition, and a second press on the way turns it back", async () => {
  const updates: (() => void)[] = [], onCheckedChange = jest.fn();
  await render(<ThemeSwitch checked={false} onCheckedChange={onCheckedChange} transition={(update, { origin }) => { expect(origin.current).toBeTruthy(); updates.push(update); }} />);
  await fireEvent.press(screen.getByRole("switch"));
  await fireEvent.press(screen.getByRole("switch"));
  expect(onCheckedChange).not.toHaveBeenCalled();
  updates.forEach((update) => update());
  expect(onCheckedChange.mock.calls).toEqual([[true]]);
});

test("the liquid look says which theme is on, in the words it is given", async () => {
  await render(<ThemeSwitch look="liquid" words={{ dark: "تاریک" }} />);
  // On the track to both sides of the bubble, and inside it. The drawing is not read out.
  expect(screen.getAllByText("Light", { includeHiddenElements: true })).toHaveLength(3);
  expect(screen.getAllByText("تاریک", { includeHiddenElements: true })).toHaveLength(3);
  expect(screen.getByRole("switch", { name: "Dark mode" })).toBeTruthy();
});

test("disabled blocks it", async () => {
  const onCheckedChange = jest.fn();
  await render(<ThemeSwitch disabled onCheckedChange={onCheckedChange} />);
  await fireEvent.press(screen.getByRole("switch", { disabled: true }));
  expect(onCheckedChange).not.toHaveBeenCalled();
});

test("a bite leaves a disc, a crescent or a ring", () => {
  expect(bitten(12, 12, 5, 40, 12, 5).match(/M/g)).toHaveLength(1);
  expect(bitten(12, 12, 9, 17, 7, 8)).toMatch(/^M.*A9 9 0 \d 1 .*A8 8 0 \d 0 .*Z$/);
  expect(bitten(12, 12, 9, 12, 12, 6).match(/M/g)).toHaveLength(2);
});
