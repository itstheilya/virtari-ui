import { AccessibilityInfo } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Toaster, toast, toastStore } from "../src";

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
