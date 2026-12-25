import { Text } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { useWindowClass } from "../src";
import { setWindow } from "./window";

function Probe() {
  const { size, short, fontScale, width, height } = useWindowClass();
  return <Text>{`${size} ${short ? "short" : "tall"} ${fontScale} ${width}x${height}`}</Text>;
}

afterEach(() => setWindow(390, 844));

test.each([
  [320, 568, "compact tall"],
  [390, 844, "compact tall"],
  [599, 960, "compact tall"],
  [600, 960, "medium tall"],
  [820, 1180, "medium tall"],
  [839, 1180, "medium tall"],
  [840, 1180, "expanded tall"],
  [1180, 820, "expanded tall"],
  [1366, 1024, "expanded tall"],
  // A phone on its side is wide and short at once.
  [844, 390, "expanded short"],
  [568, 320, "compact short"],
  // Half of a tablet held upright, above another app.
  [820, 479, "medium short"],
  [820, 480, "medium tall"],
])("%i by %i is %s", async (width, height, words) => {
  await setWindow(width, height);
  await render(<Probe />);
  expect(screen.getByText(new RegExp(`^${words} `))).toBeTruthy();
});

test("follows the window while it is open: a turn, a split view, larger text", async () => {
  await setWindow(390, 844);
  await render(<Probe />);
  expect(screen.getByText("compact tall 1 390x844")).toBeTruthy();
  await setWindow(844, 390);
  expect(screen.getByText("expanded short 1 844x390")).toBeTruthy();
  // A tablet on its side that gives two thirds to another app is a phone-sized window.
  await setWindow(1180, 820);
  await setWindow(393, 820);
  expect(screen.getByText("compact tall 1 393x820")).toBeTruthy();
  await setWindow(393, 820, 2);
  expect(screen.getByText("compact tall 2 393x820")).toBeTruthy();
});

test("goes by the window, not the screen it is on", async () => {
  await setWindow(507, 1024, 1, { width: 1366, height: 1024 });
  await render(<Probe />);
  expect(screen.getByText("compact tall 1 507x1024")).toBeTruthy();
});
