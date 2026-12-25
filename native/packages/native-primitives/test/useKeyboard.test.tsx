import { Keyboard, Platform, Text, View } from "react-native";
import { act, render, screen } from "@virtari-packages/native-test";
import { useKeyboard, useKeyboardInset } from "../src";
import { keyboardEvents, measureAs, setWindow } from "./window";

function Probe({ active = true }: { active?: boolean }) {
  const place = useKeyboard(active);
  const { inset } = useKeyboardInset(active);
  return <Text>{place ? `top ${place.top} inset ${inset}` : `none inset ${inset}`}</Text>;
}

const shown = (text: string) => expect(screen.getByText(text)).toBeTruthy();
const settle = () => act(async () => { jest.advanceTimersByTime(200); });
let events: ReturnType<typeof keyboardEvents>;
const os = Platform.OS;
const metrics = Keyboard.metrics;

beforeEach(() => { jest.useFakeTimers(); events = keyboardEvents(); });
afterEach(async () => {
  events.restore();
  jest.restoreAllMocks();
  jest.useRealTimers();
  Platform.OS = os;
  Keyboard.metrics = metrics;
  await setWindow(390, 844);
});

describe("iOS", () => {
  test("a docked keyboard is reported as it starts to move, and gone as it starts to leave", async () => {
    await setWindow(390, 844);
    measureAs({ width: 390, height: 844 });
    await render(<Probe />);
    shown("none inset 0");
    await events.send("keyboardWillChangeFrame", { screenY: 508, height: 336, width: 390 });
    await settle();
    shown("top 508 inset 336");
    // The frame iOS sends on the way out starts at the bottom of the screen.
    await events.send("keyboardWillChangeFrame", { screenY: 844, height: 336, width: 390 });
    shown("none inset 0");
    await events.send("keyboardWillChangeFrame", { screenY: 508, height: 336, width: 390 });
    await events.send("keyboardWillHide");
    shown("none inset 0");
  });

  test("a floating keyboard on an iPad covers no edge, so nothing moves for it", async () => {
    await setWindow(820, 1180);
    measureAs({ width: 820, height: 1180 });
    await render(<Probe />);
    await events.send("keyboardWillChangeFrame", { screenY: 700, height: 290, width: 320 });
    await settle();
    shown("none inset 0");
    // Docked again by pinching it out.
    await events.send("keyboardWillChangeFrame", { screenY: 834, height: 346, width: 820 });
    await settle();
    shown("top 834 inset 346");
    // And floated again while it is up.
    await events.send("keyboardWillChangeFrame", { screenY: 600, height: 290, width: 320 });
    await settle();
    shown("none inset 0");
  });

  test("a split or undocked keyboard does not reach the bottom edge either", async () => {
    await setWindow(820, 1180);
    measureAs({ width: 820, height: 1180 });
    await render(<Probe />);
    await events.send("keyboardWillChangeFrame", { screenY: 500, height: 300, width: 820 });
    await settle();
    shown("none inset 0");
  });

  test("the bar of a hardware keyboard is docked and counts", async () => {
    await setWindow(820, 1180);
    measureAs({ width: 820, height: 1180 });
    await render(<Probe />);
    await events.send("keyboardWillChangeFrame", { screenY: 1125, height: 55, width: 820 });
    await settle();
    shown("top 1125 inset 55");
  });

  test("turning the device with the keyboard up moves the place to the new frame", async () => {
    await setWindow(820, 1180);
    measureAs({ width: 820, height: 1180 });
    await render(<Probe />);
    await events.send("keyboardWillChangeFrame", { screenY: 834, height: 346, width: 820 });
    await settle();
    shown("top 834 inset 346");
    // The new frame arrives first, while the screen still has its old size.
    jest.mocked(View.prototype.measureInWindow).mockRestore();
    measureAs({ width: 1180, height: 820 });
    await events.send("keyboardWillChangeFrame", { screenY: 400, height: 420, width: 1180 });
    expect(screen.getByText(/^top 400 /)).toBeTruthy();
    await setWindow(1180, 820);
    await settle();
    shown("top 400 inset 420");
  });

  test("a turn that sends no keyboard event reads the keyboard again", async () => {
    await setWindow(390, 844);
    measureAs({ width: 390, height: 844 });
    await render(<Probe />);
    await events.send("keyboardWillChangeFrame", { screenY: 508, height: 336, width: 390 });
    await settle();
    shown("top 508 inset 336");
    jest.mocked(View.prototype.measureInWindow).mockRestore();
    measureAs({ width: 844, height: 390 });
    Keyboard.metrics = () => ({ screenX: 0, screenY: 190, width: 844, height: 200 });
    await setWindow(844, 390);
    await settle();
    shown("top 190 inset 200");
  });

  test("a keyboard that is already up when it starts is found", async () => {
    await setWindow(390, 844);
    measureAs({ width: 390, height: 844 });
    Keyboard.metrics = () => ({ screenX: 0, screenY: 508, width: 390, height: 336 });
    await render(<Probe />);
    await settle();
    shown("top 508 inset 336");
  });

  test("an inactive hook listens to nothing", async () => {
    await render(<Probe active={false} />);
    expect(Object.keys(events.listeners)).toHaveLength(0);
    shown("none inset 0");
  });
});

describe("Android", () => {
  beforeEach(() => { Platform.OS = "android"; });

  test("a window drawn edge to edge loses what the keyboard covers", async () => {
    await setWindow(412, 915);
    measureAs({ width: 412, height: 915 });
    await render(<Probe />);
    await events.send("keyboardDidShow", { screenY: 615, height: 300, width: 412 });
    await settle();
    shown("top 615 inset 300");
    await events.send("keyboardDidHide");
    shown("none inset 0");
  });

  test("a window the system already made smaller is not shrunk twice", async () => {
    await setWindow(412, 915);
    // adjustResize: the layer for overlays now ends where the keyboard starts.
    measureAs({ width: 412, height: 615 });
    await render(<Probe />);
    await events.send("keyboardDidShow", { screenY: 615, height: 300, width: 412 });
    await settle();
    shown("top 615 inset 0");
  });

  test("a window that shrinks a moment after the keyboard reported is measured again", async () => {
    await setWindow(412, 915);
    const first = measureAs({ width: 412, height: 915 });
    await render(<Probe />);
    await events.send("keyboardDidShow", { screenY: 615, height: 300, width: 412 });
    shown("top 615 inset 300");
    first.mockRestore();
    measureAs({ width: 412, height: 615 });
    await settle();
    shown("top 615 inset 0");
  });

  test("a taller keyboard, such as its emoji page, updates the place", async () => {
    await setWindow(412, 915);
    measureAs({ width: 412, height: 915 });
    await render(<Probe />);
    await events.send("keyboardDidShow", { screenY: 615, height: 300, width: 412 });
    await events.send("keyboardDidShow", { screenY: 555, height: 360, width: 412 });
    await settle();
    shown("top 555 inset 360");
  });

  test("the upper app of a split screen is not covered by a keyboard below it", async () => {
    await setWindow(412, 440, 1, { width: 412, height: 915 });
    measureAs({ width: 412, height: 440 });
    await render(<Probe />);
    await events.send("keyboardDidShow", { screenY: 615, height: 300, width: 412 });
    await settle();
    shown("top 615 inset 0");
  });
});
