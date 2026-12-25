import { StyleSheet } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { THEME_LEAD, ThemeSwitch, type ThemeSwitchLook } from "../src";
import { around } from "../src/Liquid";
import { bitten } from "../src/looks";

const LOOKS: ThemeSwitchLook[] = ["sky", "pill", "dial", "morph", "eclipse", "horizon", "bulb", "coin", "liquid"];

test.each(LOOKS)("%s is a named switch that toggles", async (look) => {
  const onCheckedChange = jest.fn();
  await render(<ThemeSwitch look={look} onCheckedChange={onCheckedChange} />);
  await fireEvent.press(screen.getByRole("switch", { name: "Dark mode", checked: false }));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("switch", { checked: true })).toBeTruthy();
});

describe("with a transition", () => {
  const press = () => fireEvent.press(screen.getByRole("switch"));
  const wait = (time: number) => act(async () => { jest.advanceTimersByTime(time); });
  beforeEach(() => { jest.useFakeTimers(); });
  afterEach(() => { jest.useRealTimers(); });

  test("the switch turns at once, and the app follows when that has been seen", async () => {
    const updates: (() => void)[] = [], onCheckedChange = jest.fn();
    await render(<ThemeSwitch checked={false} onCheckedChange={onCheckedChange} transition={(update, { origin }) => { expect(origin.current).toBeTruthy(); updates.push(update); }} />, { motion: "full" });
    await press();
    expect(screen.getByRole("switch", { checked: true })).toBeTruthy();
    await wait(THEME_LEAD - 1);
    expect(updates).toHaveLength(0);
    await wait(1);
    expect(updates).toHaveLength(1);
    expect(onCheckedChange).not.toHaveBeenCalled();
    await act(async () => updates[0]!());
    expect(onCheckedChange.mock.calls).toEqual([[true]]);
  });

  test("a second press before that turns it back and nothing changes", async () => {
    const transition = jest.fn(), onCheckedChange = jest.fn();
    await render(<ThemeSwitch onCheckedChange={onCheckedChange} transition={transition} />, { motion: "full" });
    await press();
    await press();
    expect(screen.getByRole("switch", { checked: false })).toBeTruthy();
    await wait(THEME_LEAD * 2);
    expect(transition).not.toHaveBeenCalled();
    expect(onCheckedChange).not.toHaveBeenCalled();
  });

  test("a press during a transition waits for its end", async () => {
    let end!: () => void;
    const transition = jest.fn((update: () => void) => { update(); return new Promise<void>((done) => { end = done; }); });
    await render(<ThemeSwitch transition={transition} />, { motion: "full" });
    await press();
    await wait(THEME_LEAD);
    await press();
    await wait(THEME_LEAD * 3);
    expect(screen.getByRole("switch", { checked: false })).toBeTruthy();
    expect(transition).toHaveBeenCalledTimes(1);
    end();
    await wait(1);
    expect(transition).toHaveBeenCalledTimes(2);
  });

  test("with reduced motion the app does not wait, and a switch that goes away still counts", async () => {
    const onCheckedChange = jest.fn(), transition = jest.fn();
    const still = await render(<ThemeSwitch onCheckedChange={onCheckedChange} transition={transition} />, { motion: "reduced" });
    await press();
    expect(onCheckedChange).toHaveBeenCalledTimes(1);
    await still.unmount();
    const gone = await render(<ThemeSwitch onCheckedChange={onCheckedChange} transition={transition} />, { motion: "full" });
    await press();
    await gone.unmount();
    expect(onCheckedChange).toHaveBeenCalledTimes(2);
    expect(transition).not.toHaveBeenCalled();
  });
});

test("the liquid look says which theme is on, in the words it is given", async () => {
  await render(<ThemeSwitch look="liquid" words={{ dark: "تاریک" }} />);
  // On the track to both sides of the bubble, and inside it. The drawing is not read out.
  expect(screen.getAllByText("Light", { includeHiddenElements: true })).toHaveLength(3);
  expect(screen.getAllByText("تاریک", { includeHiddenElements: true })).toHaveLength(3);
  expect(screen.getByRole("switch", { name: "Dark mode" })).toBeTruthy();
});

test.each(["xs", "sm", "md", "lg", "xl"] as const)("at size %s it is as high as a button", async (size) => {
  await render(<><Button size={size}>Save</Button><ThemeSwitch look="liquid" size={size} /></>);
  const height = (role: "button" | "switch") => StyleSheet.flatten(screen.getByRole(role).props.style).height ?? StyleSheet.flatten(screen.getByRole(role).props.style).minHeight;
  expect(height("switch")).toBeGreaterThan(0);
  expect(height("switch")).toBe(height("button"));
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

test("the track of the liquid look is whole beside a small thumb, and cut round open glass", () => {
  expect(around(15.5, 27, 21).match(/M/g)).toHaveLength(1);
  // In the middle a piece is left on both sides, and at either end only on one.
  expect(around(32, 38, 33).match(/M/g)).toHaveLength(2);
  expect(around(15.5, 38, 33).match(/M/g)).toHaveLength(1);
  expect(around(48.5, 38, 33).match(/M/g)).toHaveLength(1);
  // On the way the glass may cut the round end of the track itself.
  for (let x = 12; x <= 52; x += 0.25) for (const height of [26, 30, 33]) expect(around(x, 38, height)).not.toMatch(/NaN|Infinity/);
  expect(around(32, 100, 33)).toBe("M0 0");
});
