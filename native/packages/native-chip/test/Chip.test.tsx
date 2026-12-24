import { act, fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { Text } from "react-native";
import { Chip, ChipIcon, ChipLabel, ChipRemove } from "../src";

test("the remove button is named after the chip and leaves the icon out", async () => {
  const onRemove = jest.fn();
  await render(<Chip><ChipIcon><Text>★</Text></ChipIcon><ChipLabel>Aria</ChipLabel><ChipRemove onPress={onRemove} accessibilityLabel={undefined} /></Chip>);
  expect(screen.queryByText("★")).toBeNull();
  await fireEvent.press(screen.getByRole("button", { name: /Aria$/ }));
  expect(onRemove).toHaveBeenCalledTimes(1);
});

test("a pressable chip is one button and offers removal as an action", async () => {
  const onPress = jest.fn(), onRemove = jest.fn();
  await render(<Chip onPress={onPress}><ChipLabel>Aria</ChipLabel><ChipRemove onPress={onRemove} /></Chip>);
  const chip = screen.getByRole("button");
  expect(chip.props.accessibilityActions).toEqual([{ name: "delete", label: "Remove Aria" }]);
  await fireEvent(chip, "accessibilityAction", { nativeEvent: { actionName: "delete" } });
  expect(onRemove).toHaveBeenCalledTimes(1);
  await fireEvent.press(chip);
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("disabled blocks the chip and its remove button", async () => {
  const onRemove = jest.fn();
  await render(<Chip disabled><ChipLabel>Aria</ChipLabel><ChipRemove onPress={onRemove} /></Chip>);
  await fireEvent.press(screen.getByRole("button", { disabled: true }));
  expect(onRemove).not.toHaveBeenCalled();
});

test("says when it has left, so a list can unmount it", async () => {
  const onMotionEnd = jest.fn();
  await render(<Chip motion="exit" onMotionEnd={onMotionEnd}>Aria</Chip>);
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 300)); });
  await waitFor(() => expect(onMotionEnd).toHaveBeenCalledWith("exit"));
});
