import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { StyleSheet } from "react-native";
import { Button } from "@virtari-packages/native-button";
import { ButtonGroup } from "../src";

// Reanimated adds the matcher at run time, without a type.
const animated = (node: unknown) => expect(node) as unknown as { toHaveAnimatedStyle(style: object): void };
const scales = (id: string) => (StyleSheet.flatten(screen.getByTestId(id).props.style).transform ?? []) as Record<string, number>[];
const scaleX = (id: string) => scales(id).find((part) => "scaleX" in part)?.scaleX ?? 1;

test("an attached group gives as one body: the bar moves, its buttons do not", async () => {
  jest.useFakeTimers();
  try {
    await render(<ButtonGroup attached testID="bar"><Button testID="a">Back</Button><Button testID="b">Next</Button></ButtonGroup>, { motion: "full" });
    await fireEvent(screen.getByTestId("bar"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: 160, height: 44 } } });
    await fireEvent(screen.getByTestId("a"), "pressIn", { nativeEvent: { locationX: 10, locationY: 10, pageX: 10, pageY: 10 } });
    await act(async () => { jest.advanceTimersByTime(1500); });
    animated(screen.getByTestId("bar")).toHaveAnimatedStyle({ transform: [{ translateX: 0 }, { translateY: 0 }, { scaleX: 0.98 }, { scaleY: 0.98 }] });
    expect(scaleX("a")).toBe(1);
    await fireEvent(screen.getByTestId("a"), "pressOut", { nativeEvent: {} });
    await act(async () => { jest.advanceTimersByTime(1500); });
    animated(screen.getByTestId("bar")).toHaveAnimatedStyle({ transform: [{ translateX: 0 }, { translateY: 0 }, { scaleX: 1 }, { scaleY: 1 }] });
  } finally {
    jest.useRealTimers();
  }
});

test("in liquid glass an attached bar is one piece of glass, and a bar of solid buttons has none", async () => {
  const { glass } = jest.requireActual("../../native-primitives/test/glassMode") as typeof import("../../native-primitives/test/glassMode");
  const view = await render(<ButtonGroup attached variant="outline"><Button>Back</Button><Button variant="soft">Today</Button><Button>Next</Button></ButtonGroup>, glass);
  expect(screen.getAllByTestId("glass-control")).toHaveLength(1);
  await view.rerender(<ButtonGroup attached><Button>Back</Button><Button>Next</Button></ButtonGroup>);
  expect(screen.queryByTestId("glass-control")).toBeNull();
  await view.rerender(<ButtonGroup variant="outline"><Button>Back</Button><Button>Next</Button></ButtonGroup>);
  expect(screen.getAllByTestId("glass-control")).toHaveLength(2);
});
