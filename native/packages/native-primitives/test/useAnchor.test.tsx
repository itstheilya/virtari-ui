import { Text, View } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { useAnchor, type AnchorOptions } from "../src";
import { keyboardEvents, setWindow } from "./window";

/** The layer overlays are drawn in, and the trigger inside it, in window coordinates. */
let host = { x: 0, y: 0, width: 390, height: 844 };
let trigger = { x: 20, y: 100, width: 120, height: 44 };

function Probe(options: Partial<AnchorOptions>) {
  const anchor = useAnchor({ open: true, ...options });
  const { start, top, maxHeight } = anchor.style;
  return (
    <>
      <View ref={anchor.triggerRef} testID="trigger" />
      <View testID="content" onLayout={anchor.onContentLayout} />
      <Text>{anchor.ready ? `${anchor.side} start ${start} top ${top} max ${maxHeight} room ${anchor.room}` : "waiting"}</Text>
    </>
  );
}

const settle = () => act(async () => { jest.advanceTimersByTime(300); });
const layout = (width: number, height: number) => fireEvent(screen.getByTestId("content"), "layout", { nativeEvent: { layout: { width, height } } });
const shown = (text: string) => expect(screen.getByText(text)).toBeTruthy();

beforeEach(() => {
  jest.useFakeTimers();
  host = { x: 0, y: 0, width: 390, height: 844 };
  trigger = { x: 20, y: 100, width: 120, height: 44 };
  jest.spyOn(View.prototype, "measureInWindow").mockImplementation((function (this: { props: { testID?: string } }, callback: (x: number, y: number, width: number, height: number) => void) {
    const box = this.props.testID === "trigger" ? trigger : host;
    callback(box.x, box.y, box.width, box.height);
  }) as never);
});
afterEach(async () => { jest.restoreAllMocks(); jest.useRealTimers(); await setWindow(390, 844); });

test("waits for its content to be measured, then sits below its trigger", async () => {
  await setWindow(390, 844);
  await render(<Probe />);
  await settle();
  shown("waiting");
  await layout(200, 300);
  shown("bottom start 20 top 150 max 682 room 682");
});

test("goes above its trigger when there is more room there", async () => {
  await setWindow(390, 844);
  trigger = { x: 20, y: 700, width: 120, height: 44 };
  await render(<Probe sideOffset={8} />);
  await settle();
  await layout(200, 300);
  shown("top start 20 top 392 max 680 room 680");
});

test("is placed again when the device turns while it is open", async () => {
  await setWindow(390, 844);
  await render(<Probe />);
  await settle();
  await layout(200, 300);
  shown("bottom start 20 top 150 max 682 room 682");
  host = { x: 0, y: 0, width: 844, height: 390 };
  trigger = { x: 600, y: 60, width: 120, height: 44 };
  await setWindow(844, 390);
  await settle();
  shown("bottom start 600 top 110 max 268 room 268");
});

test("stays above a docked keyboard and ignores a floating one", async () => {
  const events = keyboardEvents();
  await setWindow(820, 1180);
  host = { x: 0, y: 0, width: 820, height: 1180 };
  trigger = { x: 40, y: 500, width: 200, height: 44 };
  await render(<Probe />);
  await settle();
  await layout(300, 400);
  shown("bottom start 40 top 550 max 618 room 618");
  await events.send("keyboardWillChangeFrame", { screenY: 700, height: 290, width: 320 });
  await settle();
  shown("bottom start 40 top 550 max 618 room 618");
  // Docked, it leaves 134 points below the field, so the content goes above.
  await events.send("keyboardWillChangeFrame", { screenY: 834, height: 346, width: 820 });
  await settle();
  shown("top start 40 top 94 max 482 room 482");
  events.restore();
});

test("mirrors in right-to-left and keeps to the safe sides", async () => {
  await setWindow(390, 844);
  trigger = { x: 250, y: 100, width: 120, height: 44 };
  await render(<Probe />, { dir: "rtl" });
  await settle();
  await layout(200, 300);
  // Its end edge lines up with the trigger's, written from the start side, which is the right.
  shown("bottom start 20 top 150 max 682 room 682");
});
