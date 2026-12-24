import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Button } from "@virtari-packages/native-button";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "../src";

const Example = ({ onPress, label = "Archive", text = "Moves it out of the inbox" }: { onPress?: () => void; label?: string; text?: string }) => (
  <Tooltip>
    <TooltipTrigger asChild><Button accessibilityLabel={label} onPress={onPress}>A</Button></TooltipTrigger>
    <TooltipContent>{text}</TooltipContent>
  </Tooltip>
);
const trigger = () => screen.getByRole("button");

test("screen readers get the words as a hint without opening it", async () => {
  await render(<Example />);
  expect(trigger().props.accessibilityHint).toBe("Moves it out of the inbox");
  expect(screen.queryByText("Moves it out of the inbox")).toBeNull();
});

test("a tooltip that repeats the name is not read twice", async () => {
  await render(<Example text="Archive" />);
  expect(trigger().props.accessibilityHint).toBeUndefined();
});

test("a long press opens it and leaves the trigger's own press alone", async () => {
  const onPress = jest.fn();
  await render(<Example onPress={onPress} />);
  await fireEvent(trigger(), "longPress");
  expect(screen.getByText("Moves it out of the inbox")).toBeTruthy();
  await fireEvent.press(trigger());
  expect(onPress).toHaveBeenCalledTimes(1);
});

test("a mouse has to rest on it, and moving on in time cancels", async () => {
  jest.useFakeTimers();
  try {
    await render(<TooltipProvider delayDuration={300}><Example /></TooltipProvider>);
    await fireEvent(trigger(), "hoverIn");
    await act(async () => { jest.advanceTimersByTime(200); });
    await fireEvent(trigger(), "hoverOut");
    await act(async () => { jest.advanceTimersByTime(500); });
    expect(screen.queryByText("Moves it out of the inbox")).toBeNull();
    await fireEvent(trigger(), "hoverIn");
    await act(async () => { jest.advanceTimersByTime(320); });
    expect(screen.getByText("Moves it out of the inbox")).toBeTruthy();
  } finally { jest.useRealTimers(); }
});
