import { useState } from "react";
import { BackHandler, Dimensions, Keyboard, Platform, StyleSheet, Text, View } from "react-native";
import { act, fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { Button } from "@virtari-packages/native-button";
import { Dialog, DialogBody, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger, type DialogContentProps, type DialogProps } from "../src";

const Example = ({ content, ...root }: DialogProps & { content?: DialogContentProps }) => (
  <Dialog {...root}>
    <DialogTrigger asChild><Button>Rename</Button></DialogTrigger>
    <DialogContent showCloseButton closeButtonLabel="Dismiss" {...content}>
      <DialogHeader><DialogTitle>Rename board</DialogTitle><DialogDescription>Pick a name.</DialogDescription></DialogHeader>
      <DialogBody><Text>Body</Text></DialogBody>
      <DialogFooter><DialogClose asChild><Button>Save</Button></DialogClose></DialogFooter>
    </DialogContent>
  </Dialog>
);
const gone = () => waitFor(() => expect(screen.queryByText("Rename board")).toBeNull());

test("opens from its trigger, hides the page from screen readers and closes from a button", async () => {
  const onOpenChange = jest.fn();
  await render(<Example onOpenChange={onOpenChange} />);
  expect(screen.getByRole("button", { name: "Rename", expanded: false })).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Rename" }));
  expect(onOpenChange).toHaveBeenLastCalledWith(true);
  expect(screen.getByRole("header", { name: "Rename board" })).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Rename" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Save" }));
  expect(onOpenChange).toHaveBeenLastCalledWith(false);
  await gone();
});

test("the built-in close button carries the given label", async () => {
  await render(<Example defaultOpen />);
  await fireEvent.press(screen.getByRole("button", { name: "Dismiss" }));
  await gone();
});

test("a controlled dialog stays until its owner closes it", async () => {
  const Owner = () => {
    const [open, setOpen] = useState(true);
    return <><Example open={open} onOpenChange={() => {}} /><Text onPress={() => setOpen(false)}>outside</Text></>;
  };
  await render(<Owner />);
  await fireEvent.press(screen.getByRole("button", { name: "Save" }));
  expect(screen.getByText("Rename board")).toBeTruthy();
  await fireEvent.press(screen.getByText("outside", { includeHiddenElements: true }));
  await gone();
});

test("the back button closes it unless that is prevented", async () => {
  const os = Platform.OS;
  Platform.OS = "android";
  const listeners: Array<(event: never) => boolean | null | undefined> = [];
  const spy = jest.spyOn(BackHandler, "addEventListener").mockImplementation((_name, listener) => { listeners.push(listener); return { remove: () => {} }; });
  try {
    const onOpenChange = jest.fn();
    await render(<Example open onOpenChange={onOpenChange} content={{ preventCloseOnEscape: true }} />);
    await act(async () => { listeners.at(-1)!(undefined as never); });
    expect(onOpenChange).not.toHaveBeenCalled();
    await screen.rerender(<Example open onOpenChange={onOpenChange} />);
    await act(async () => { listeners.at(-1)!(undefined as never); });
    expect(onOpenChange).toHaveBeenCalledWith(false);
  } finally {
    Platform.OS = os;
    spy.mockRestore();
  }
});

test("the space it may take shrinks by what the keyboard covers", async () => {
  const listeners: Record<string, (event: unknown) => void> = {};
  const spy = jest.spyOn(Keyboard, "addListener").mockImplementation(((name: string, listener: (event: unknown) => void) => { listeners[name] = listener; return { remove: () => {} }; }) as never);
  // The layer overlays are drawn in fills the window, which the test renderer cannot measure by itself.
  const measure = jest.spyOn(View.prototype, "measureInWindow").mockImplementation(((callback: (x: number, y: number, width: number, height: number) => void) => callback(0, 0, 750, 1334)) as never);
  await render(<Example defaultOpen />);
  const limit = () => {
    const found: number[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      const { props, children } = node as { props?: { style?: unknown; contentContainerStyle?: unknown }; children?: unknown };
      for (const style of [props?.style, props?.contentContainerStyle].flat(9) as Array<{ maxHeight?: number } | null>) if (typeof style?.maxHeight === "number") found.push(style.maxHeight);
      walk(children);
    };
    walk(screen.toJSON());
    return Math.min(...found);
  };
  const before = limit();
  // A floating keyboard on an iPad covers no edge.
  await act(async () => { listeners.keyboardWillChangeFrame!({ endCoordinates: { screenY: 600, height: 300, width: 320 }, duration: 0 }); });
  expect(limit()).toBe(before);
  await act(async () => { listeners.keyboardWillChangeFrame!({ endCoordinates: { screenY: 1334 - 300, height: 300, width: 750 }, duration: 0 }); });
  expect(before - limit()).toBeGreaterThan(280);
  spy.mockRestore();
  measure.mockRestore();
});

const setWindow = (width: number, height: number) => act(async () => { Dimensions.set({ window: { width, height, scale: 2, fontScale: 1 }, screen: { width, height, scale: 2, fontScale: 1 } }); });

/** The box the dialog is drawn in. */
const box = () => {
  let node: ReturnType<typeof screen.getByText> | null = screen.getByText("Rename board");
  while (node && node.props.role !== "dialog") node = node.parent;
  return StyleSheet.flatten(node!.props.style) as { width: number | string };
};

test.each([
  [390, 844, 390 - 2 * 16],
  [320, 568, 320 - 2 * 16],
  // Never wider than its size on a tablet, either way up.
  [820, 1180, 512],
  [1366, 1024, 512],
  // A phone on its side has room for the width, with a smaller margin above and below.
  [844, 390, 512],
])("in a %i by %i window it is %i wide", async (width, height, wide) => {
  await setWindow(width, height);
  try {
    await render(<Example defaultOpen />);
    expect(box().width).toBe(wide);
  } finally {
    await setWindow(750, 1334);
  }
});

test("a responsive dialog fills a narrow window and a low one, and follows a turn while open", async () => {
  await setWindow(390, 844);
  try {
    await render(<Example defaultOpen content={{ responsive: true }} />);
    expect(box().width).toBe("100%");
    await setWindow(844, 390);
    expect(box().width).toBe("100%");
    await setWindow(1180, 820);
    expect(box().width).toBe(512);
    expect(screen.getByText("Rename board")).toBeTruthy();
  } finally {
    await setWindow(750, 1334);
  }
});
