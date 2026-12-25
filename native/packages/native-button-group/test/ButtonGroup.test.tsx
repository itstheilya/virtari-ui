import { Dimensions } from "react-native";
import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Button } from "@virtari-packages/native-button";
import { ButtonGroup } from "../src";

// The test environment enlarges text twice. These measure at the default size unless they say otherwise.
let dimensions: jest.SpyInstance;
beforeEach(() => { dimensions = jest.spyOn(Dimensions, "get").mockReturnValue({ width: 390, height: 844, scale: 2, fontScale: 1 }); });
afterEach(() => dimensions.mockRestore());

test("the group disables its buttons and a button can opt out", async () => {
  const onPress = jest.fn();
  await render(<ButtonGroup disabled accessibilityLabel="Draft"><Button onPress={onPress}>Save</Button><Button disabled={false} onPress={onPress}>Discard</Button></ButtonGroup>);
  await fireEvent.press(screen.getByRole("button", { name: "Save", disabled: true }));
  expect(onPress).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("button", { name: "Discard" }));
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("attached buttons lose only their inner corners and keep their handlers", async () => {
  const onPressIn = jest.fn(), show = false as boolean;
  await render(<ButtonGroup attached><Button onPressIn={onPressIn}>One</Button>{show ? <Button>Hidden</Button> : null}<><Button>Two</Button></></ButtonGroup>);
  const [one, two] = screen.getAllByRole("button").map((button) => StyleSheet.flatten(button.props.style));
  expect(one).toMatchObject({ borderTopEndRadius: 0, borderBottomEndRadius: 0 });
  expect(one.borderTopStartRadius).toBeUndefined();
  expect(two).toMatchObject({ borderTopStartRadius: 0, borderBottomStartRadius: 0 });
  await fireEvent(screen.getByRole("button", { name: "One" }), "pressIn", { nativeEvent: {} });
  expect(onPressIn).toHaveBeenCalledTimes(1);
});

const laid = (width: number) => ({ nativeEvent: { layout: { x: 0, y: 0, width, height: 44 } } });

test("equal shares stack when the labels would not fit side by side, and go back when they do", async () => {
  await render(<ButtonGroup testID="group" fullWidth><Button>Keep my current plan</Button><Button>Upgrade to the yearly plan</Button></ButtonGroup>);
  const group = () => screen.getByTestId("group");
  expect(group()).toHaveStyle({ flexDirection: "row" });
  await fireEvent(group(), "layout", laid(288));
  expect(group()).toHaveStyle({ flexDirection: "column" });
  await fireEvent(group(), "layout", laid(700));
  expect(group()).toHaveStyle({ flexDirection: "row" });
});

test("short answers keep their row on the smallest phone", async () => {
  await render(<ButtonGroup testID="group" fullWidth size="lg"><Button>Decline</Button><Button>Accept</Button></ButtonGroup>);
  await fireEvent(screen.getByTestId("group"), "layout", laid(288));
  expect(screen.getByTestId("group")).toHaveStyle({ flexDirection: "row" });
});

test("a joined bar that spills over its room becomes a column", async () => {
  await render(<ButtonGroup testID="group" attached><Button>Last seven days</Button><Button>Last thirty days</Button><Button>All time</Button></ButtonGroup>);
  const buttons = () => screen.getAllByRole("button");
  for (const button of buttons()) await fireEvent(button, "layout", laid(130));
  await fireEvent(screen.getByTestId("group"), "layout", laid(288));
  expect(screen.getByTestId("group")).toHaveStyle({ flexDirection: "column" });
  const [first, last] = [buttons()[0]!, buttons()[2]!].map((button) => StyleSheet.flatten(button.props.style));
  expect(first).toMatchObject({ borderBottomStartRadius: 0, borderBottomEndRadius: 0 });
  expect(last).toMatchObject({ borderTopStartRadius: 0, borderTopEndRadius: 0 });
});

test("a joined bar that fits stays a row", async () => {
  await render(<ButtonGroup testID="group" attached><Button>Back</Button><Button>Next</Button></ButtonGroup>);
  for (const button of screen.getAllByRole("button")) await fireEvent(button, "layout", laid(70));
  await fireEvent(screen.getByTestId("group"), "layout", laid(140));
  expect(screen.getByTestId("group")).toHaveStyle({ flexDirection: "row" });
});
