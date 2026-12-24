import { StyleSheet } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { Button } from "@virtari-packages/native-button";
import { ButtonGroup } from "../src";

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
