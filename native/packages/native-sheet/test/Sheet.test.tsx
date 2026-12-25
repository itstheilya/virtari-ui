import { useRef, useState } from "react";
import { BackHandler, Platform, Text, TextInput } from "react-native";
import type { ViewRef } from "@virtari-packages/native-utils";
import { act, fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { Pressable } from "@virtari-packages/native-primitives";
import { Sheet, useSheetMode, type SheetProps } from "../src";
import { keyboardEvents, measureAs, setWindow } from "./window";

const Mode = () => <Text>{`mode ${useSheetMode()}`}</Text>;

function Picker({ anchored = true, ...props }: Partial<SheetProps> & { anchored?: boolean }) {
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const trigger = useRef<ViewRef>(null);
  return (
    <>
      <Pressable ref={trigger} accessibilityRole="button" onPress={() => setOpen(true)}><Text>Open</Text></Pressable>
      <Sheet open={open} onDismiss={() => setOpen(false)} title="City" accessibilityLabel="City" triggerRef={anchored ? trigger : undefined} {...props}>
        <Mode />
        <TextInput accessibilityLabel="Search" value={text} onChangeText={setText} />
      </Sheet>
    </>
  );
}

/** The nearest view above an element that has this prop. */
function above(element: ReturnType<typeof screen.getByText>, prop: string, value?: unknown) {
  let node: typeof element | null = element;
  while (node && (node.props[prop] === undefined || (value !== undefined && node.props[prop] !== value))) node = node.parent;
  return node!;
}

const open = () => fireEvent.press(screen.getByRole("button", { name: "Open" }));
const mode = (name: string) => expect(screen.getByText(`mode ${name}`)).toBeTruthy();

beforeEach(() => { measureAs({ width: 820, height: 1180 }); });
afterEach(async () => { jest.restoreAllMocks(); await setWindow(390, 844); });

test.each([
  [390, 844, "sheet"],
  [320, 568, "sheet"],
  // A small phone on its side is still compact.
  [568, 320, "sheet"],
  [600, 960, "popover"],
  [820, 1180, "popover"],
  [1180, 820, "popover"],
  // Too low for a popover beside the field: a panel that uses the height there is.
  [844, 390, "panel"],
])("in a %i by %i window a choice with a trigger opens as a %s", async (width, height, name) => {
  await setWindow(width, height);
  await render(<Picker />);
  await open();
  mode(name);
  expect(screen.getByRole("header", { name: "City" })).toBeTruthy();
  expect(screen.getByRole("button", { name: "Close" })).toBeTruthy();
});

test("without a trigger a wide window gets a panel, and `presentation` keeps the bottom sheet", async () => {
  await setWindow(1180, 820);
  await render(<Picker anchored={false} />);
  await open();
  mode("panel");
  await setWindow(390, 844);
  mode("sheet");
  await screen.rerender(<Picker presentation="sheet" />);
  await setWindow(1180, 820);
  mode("sheet");
});

test("what was typed survives a turn of the device and a resized split view", async () => {
  await setWindow(390, 844);
  await render(<Picker />);
  await open();
  await fireEvent.changeText(screen.getByLabelText("Search"), "osl");
  for (const [width, height, name] of [[844, 390, "panel"], [1180, 820, "popover"], [393, 820, "sheet"]] as const) {
    await setWindow(width, height);
    mode(name);
    expect(screen.getByLabelText("Search").props.value).toBe("osl");
  }
});

test("a popover with too little room beside its trigger becomes a panel", async () => {
  await setWindow(820, 1180);
  jest.restoreAllMocks();
  // Everything measures as a field close to both edges of a low layer.
  measureAs({ y: 0, width: 820, height: 500 });
  jest.useFakeTimers();
  try {
    await render(<Picker />);
    await open();
    await act(async () => { jest.advanceTimersByTime(300); });
    // The box that is placed at the trigger holds the dialog.
    await fireEvent(above(screen.getByRole("header", { name: "City" }), "role", "dialog").parent!, "layout", { nativeEvent: { layout: { width: 384, height: 400 } } });
    mode("panel");
  } finally {
    jest.useRealTimers();
  }
});

test("actions in the footer replace the close button, and Done ends a multiple choice", async () => {
  await render(<Picker footer={<Text>Apply</Text>} />);
  await open();
  expect(screen.getByText("Apply")).toBeTruthy();
  expect(screen.queryByRole("button", { name: "Close" })).toBeNull();
  await screen.rerender(<Picker doneLabel="Done" />);
  await fireEvent.press(screen.getByRole("button", { name: "Done" }));
  await waitFor(() => expect(screen.queryByText("City")).toBeNull());
});

test("the page behind is hidden from screen readers, and the close button brings it back", async () => {
  await render(<Picker />);
  await open();
  expect(screen.queryByRole("button", { name: "Open" })).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: "Close" }));
  await waitFor(() => expect(screen.getByRole("button", { name: "Open" })).toBeTruthy());
});

test("Android back closes the one on top and leaves the one under it", async () => {
  const os = Platform.OS;
  Platform.OS = "android";
  const listeners: Array<() => boolean | null | undefined> = [];
  jest.spyOn(BackHandler, "addEventListener").mockImplementation((_name, listener) => {
    listeners.push(listener as () => boolean);
    return { remove: () => { listeners.splice(listeners.indexOf(listener as () => boolean), 1); } };
  });
  try {
    const under = jest.fn(), over = jest.fn();
    await render(
      <>
        <Sheet open onDismiss={under} title="Under"><Text>one</Text></Sheet>
        <Sheet open onDismiss={over} title="Over"><Text>two</Text></Sheet>
      </>,
    );
    // The system asks the newest listener first and stops at the first that says it handled the press.
    let handled = false;
    await act(async () => { for (const listener of listeners.toReversed()) if (listener()) { handled = true; break; } });
    expect(handled).toBe(true);
    expect(over).toHaveBeenCalledTimes(1);
    expect(under).not.toHaveBeenCalled();
  } finally {
    Platform.OS = os;
  }
});

test("Escape from a hardware keyboard dismisses", async () => {
  const onDismiss = jest.fn();
  await render(<Sheet open onDismiss={onDismiss} title="City"><TextInput accessibilityLabel="Search" /></Sheet>);
  // The key goes to the field that has focus and rises to the layer.
  const layer = above(screen.getByLabelText("Search"), "onKeyDown");
  await fireEvent(layer, "keyDown", { nativeEvent: { key: "a" } });
  expect(onDismiss).not.toHaveBeenCalled();
  await fireEvent(layer, "keyDown", { nativeEvent: { key: "Escape" } });
  expect(onDismiss).toHaveBeenCalledTimes(1);
});

test("a docked keyboard lifts the panel, a floating one does not", async () => {
  await setWindow(844, 390);
  jest.restoreAllMocks();
  measureAs({ width: 844, height: 390 });
  const events = keyboardEvents();
  const limit = () => {
    const found: number[] = [];
    const walk = (node: unknown) => {
      if (!node || typeof node !== "object") return;
      if (Array.isArray(node)) { node.forEach(walk); return; }
      const { props, children } = node as { props?: { style?: unknown }; children?: unknown };
      for (const style of [props?.style].flat(9) as Array<{ maxHeight?: number } | null>) if (typeof style?.maxHeight === "number") found.push(style.maxHeight);
      walk(children);
    };
    walk(screen.toJSON());
    return Math.min(...found);
  };
  await render(<Picker />);
  await open();
  const before = limit();
  await events.send("keyboardWillChangeFrame", { screenY: 100, height: 200, width: 320 });
  expect(limit()).toBe(before);
  await events.send("keyboardWillChangeFrame", { screenY: 190, height: 200, width: 844 });
  await waitFor(() => expect(before - limit()).toBeGreaterThan(150));
  events.restore();
});
