import { AccessibilityInfo, Dimensions, Keyboard, StyleSheet, View } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Toaster, toast, toastStore, type ToasterProps } from "../src";
import { swipeDismisses } from "../src/swipe";

beforeEach(() => {
  jest.useFakeTimers();
  jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(false);
});
afterEach(async () => { await act(async () => { toastStore.removeAll(); }); jest.useRealTimers(); jest.restoreAllMocks(); });
const pass = (ms: number) => act(async () => { jest.advanceTimersByTime(ms); });
const show = async (run: () => void) => { await act(async () => run()); };

test("a plain toast leaves by itself, one with an action stays long enough to reach it", async () => {
  await render(<Toaster />);
  await show(() => { toast.success("Saved"); toast.undo("Deleted", "1 file", () => {}); });
  await pass(6000);
  expect(screen.queryByText("Saved")).toBeNull();
  expect(screen.getByRole("button", { name: "Undo" })).toBeTruthy();
  await pass(6000);
  expect(screen.queryByRole("button", { name: "Undo" })).toBeNull();
});

test("an action runs once and closes the toast", async () => {
  const onUndo = jest.fn();
  await render(<Toaster />);
  await show(() => { toast.undo("Deleted", undefined, onUndo); });
  await fireEvent.press(screen.getByRole("button", { name: "Undo" }));
  await pass(1200);
  expect(onUndo).toHaveBeenCalledTimes(1);
  expect(screen.queryByText("Deleted")).toBeNull();
});

test("a promise turns one toast from loading into its result", async () => {
  await render(<Toaster />);
  let fail!: (error: Error) => void;
  let result!: Promise<unknown>;
  await show(() => { result = toast.promise(new Promise((_, reject) => { fail = reject; }), { loading: "Sending", success: "Sent", error: (error) => (error as Error).message }); });
  await pass(20000);
  expect(screen.getByText("Sending")).toBeTruthy();
  await act(async () => { fail(new Error("Offline")); await expect(result).rejects.toThrow("Offline"); });
  expect(screen.getByText("Offline")).toBeTruthy();
  expect(toastStore.getSnapshot()).toHaveLength(1);
  await pass(10000);
  expect(screen.queryByText("Offline")).toBeNull();
});

test("the type is announced with the words, and an error does not wait its turn", async () => {
  const announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions").mockImplementation(() => {});
  await render(<Toaster typeLabels={{ error: "Fehler" }} />);
  await show(() => { toast.error("Not sent", "Try again"); });
  expect(announce).toHaveBeenLastCalledWith("Fehler, Not sent, Try again", { queue: false });
  await show(() => { toast.info("Synced"); });
  expect(announce).toHaveBeenLastCalledWith("Info, Synced", { queue: true });
});

test("nothing times out while a screen reader is on, and the close button works", async () => {
  jest.spyOn(AccessibilityInfo, "isScreenReaderEnabled").mockResolvedValue(true);
  await render(<Toaster closeLabel="Schließen" />);
  await show(() => { toast.success("Saved"); });
  await pass(60000);
  await fireEvent.press(screen.getByRole("button", { name: "Schließen" }));
  await pass(1200);
  expect(screen.queryByText("Saved")).toBeNull();
});

test("a tap opens the stack, and only then the ones behind are readable", async () => {
  await render(<Toaster />);
  await show(() => { toast.success("First"); toast.success("Second"); });
  expect(screen.queryByText("First", { includeHiddenElements: false })).toBeNull();
  await fireEvent.press(screen.getByLabelText("Success, Second"));
  expect(screen.getByText("First", { includeHiddenElements: false })).toBeTruthy();
});

test("without a Toaster a dismissed toast is gone at once", async () => {
  const id = toast.success("Saved");
  toast.dismiss(id);
  expect(toastStore.getSnapshot()).toHaveLength(0);
});

const setWindow = (width: number, height: number) => act(async () => { Dimensions.set({ window: { width, height, scale: 2, fontScale: 1 }, screen: { width, height, scale: 2, fontScale: 1 } }); });
/** The column the toasts stand in, and the padded layer that places it. */
const column = () => {
  const region = screen.getByLabelText("Notifications");
  return { width: StyleSheet.flatten(region.props.style).width as number, layer: StyleSheet.flatten(region.parent!.props.style) };
};

describe("in the window", () => {
  afterEach(() => setWindow(390, 844));
  const place = async (width: number, height: number, props: ToasterProps = {}) => {
    await setWindow(width, height);
    await render(<Toaster {...props} />);
    await show(() => { toast.success("Saved"); });
    return column();
  };

  test("a phone uses its width, whatever the position", async () => {
    const { width, layer } = await place(390, 844, { position: "bottom-right" });
    expect(layer.alignItems).toBe("center");
    expect(width).toBe(390 - 2 * 12);
  });

  test("a tablet keeps them 420 wide at the side they were given, and a phone on its side too", async () => {
    for (const [width, height, margin] of [[820, 1180, 24], [1366, 1024, 24], [844, 390, 12]] as const) {
      const end = await place(width, height, { position: "top-right" });
      expect(end.width).toBe(420);
      expect(end.layer).toMatchObject({ alignItems: "flex-end", paddingRight: margin, paddingTop: margin });
      await act(async () => { toastStore.removeAll(); });
      await screen.unmount();
    }
    expect((await place(820, 1180, { position: "bottom-left" })).layer.alignItems).toBe("flex-start");
    await screen.unmount();
    expect((await place(820, 1180, { position: "top-center" })).layer.alignItems).toBe("center");
  });

  test("a narrow split view on a tablet is a phone again", async () => {
    const { width, layer } = await place(393, 1024, { position: "top-right" });
    expect(layer.alignItems).toBe("center");
    expect(width).toBe(393 - 2 * 12);
  });

  test("bottom toasts stand above a docked keyboard, and stay put for a floating one", async () => {
    const listeners: Record<string, Array<(event: unknown) => void>> = {};
    jest.spyOn(Keyboard, "addListener").mockImplementation(((name: string, listener: (event: unknown) => void) => { (listeners[name] ??= []).push(listener); return { remove: () => {} }; }) as never);
    jest.spyOn(View.prototype, "measureInWindow").mockImplementation(((callback: (x: number, y: number, width: number, height: number) => void) => callback(0, 0, 820, 1180)) as never);
    const before = (await place(820, 1180, { position: "bottom-center" })).layer.paddingBottom;
    const send = (frame: object) => act(async () => { listeners.keyboardWillChangeFrame!.forEach((listener) => listener({ endCoordinates: frame, duration: 0 })); jest.advanceTimersByTime(200); });
    await send({ screenY: 700, height: 290, width: 320 });
    expect(column().layer.paddingBottom).toBe(before);
    await send({ screenY: 834, height: 346, width: 820 });
    expect(column().layer.paddingBottom).toBe(346 + 24);
  });
});

describe("a swipe", () => {
  const swipe = { across: true, moved: 0, speed: 0, toward: 0, side: 1, threshold: 80 } as const;

  test("in the middle of the window it leaves either way", () => {
    expect(swipeDismisses({ ...swipe, moved: 120 })).toBe(true);
    expect(swipeDismisses({ ...swipe, moved: -120 })).toBe(true);
    expect(swipeDismisses({ ...swipe, moved: 40 })).toBe(false);
  });

  test("at a side of a tablet it leaves by that side only", () => {
    expect(swipeDismisses({ ...swipe, toward: 1, moved: 120 })).toBe(true);
    expect(swipeDismisses({ ...swipe, toward: 1, moved: -300, speed: -2000 })).toBe(false);
    expect(swipeDismisses({ ...swipe, toward: -1, moved: -120 })).toBe(true);
    expect(swipeDismisses({ ...swipe, toward: -1, moved: 300 })).toBe(false);
  });

  test("a short flick counts, a slip of the finger does not", () => {
    expect(swipeDismisses({ ...swipe, moved: 20, speed: 900 })).toBe(true);
    expect(swipeDismisses({ ...swipe, moved: 8, speed: 3000 })).toBe(false);
  });

  test("up and down it goes back to the edge it came from, with half the distance", () => {
    expect(swipeDismisses({ ...swipe, across: false, side: 1, moved: -45 })).toBe(true);
    expect(swipeDismisses({ ...swipe, across: false, side: 1, moved: 200 })).toBe(false);
    expect(swipeDismisses({ ...swipe, across: false, side: -1, moved: 45 })).toBe(true);
    expect(swipeDismisses({ ...swipe, across: false, side: -1, moved: -200 })).toBe(false);
  });
});
