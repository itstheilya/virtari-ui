import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { PillRadio, PillRadioItem, RadioCard, RadioField, RadioGroup, SegmentedRadio, SegmentedRadioItem } from "../src";

test("one choice at a time, and pressing it again changes nothing", async () => {
  const onValueChange = jest.fn();
  await render(<RadioGroup label="Plan" defaultValue="a" onValueChange={onValueChange}><RadioField value="a" label="A" /><RadioCard value="b" label="B" /></RadioGroup>);
  await fireEvent.press(screen.getByRole("radio", { name: "A" }));
  expect(onValueChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("radio", { name: "B" }));
  expect(onValueChange).toHaveBeenCalledWith("b");
  expect(screen.getByRole("radio", { name: "A", checked: false })).toBeTruthy();
  expect(screen.getByRole("radio", { name: "B", checked: true })).toBeTruthy();
});

test("a controlled group keeps the value it is given", async () => {
  const onValueChange = jest.fn();
  await render(<PillRadio accessibilityLabel="Sort" value="new" onValueChange={onValueChange}><PillRadioItem value="new">Newest</PillRadioItem><PillRadioItem value="old">Oldest</PillRadioItem></PillRadio>);
  await fireEvent.press(screen.getByRole("radio", { name: "Oldest" }));
  expect(onValueChange).toHaveBeenCalledWith("old");
  expect(screen.getByRole("radio", { name: "Newest", checked: true })).toBeTruthy();
});

test("segments select, skip disabled ones, and call their own onPress once", async () => {
  const onValueChange = jest.fn(), onPress = jest.fn();
  await render(
    <SegmentedRadio accessibilityLabel="Range" defaultValue="day" onValueChange={onValueChange}>
      <SegmentedRadioItem value="day">Day</SegmentedRadioItem>
      <SegmentedRadioItem value="week" onPress={onPress}>Week</SegmentedRadioItem>
      <SegmentedRadioItem value="year" disabled>Year</SegmentedRadioItem>
    </SegmentedRadio>,
  );
  await fireEvent.press(screen.getByRole("radio", { name: "Year", disabled: true }));
  expect(onValueChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("radio", { name: "Week" }));
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("radio", { name: "Week", checked: true })).toBeTruthy();
});
