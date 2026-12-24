import { AccessibilityInfo } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { Alert, AlertClose, AlertContent, AlertDescription, AlertIcon, AlertTitle, type AlertVariant } from "../src";

const body = <><AlertIcon /><AlertContent><AlertTitle>Could not save</AlertTitle><AlertDescription>Try again.</AlertDescription></AlertContent></>;
let announce: jest.SpyInstance;
beforeEach(() => { announce = jest.spyOn(AccessibilityInfo, "announceForAccessibilityWithOptions").mockImplementation(() => {}); });
afterEach(() => announce.mockRestore());

test.each<[AlertVariant, string, boolean]>([["danger", "assertive", false], ["warning", "polite", true], ["info", "polite", true]])("%s is announced as %s", async (variant, live, queue) => {
  await render(<Alert testID="alert" variant={variant} severityLabel="Fehler">{body}</Alert>);
  expect(screen.getByTestId("alert").props.accessibilityLiveRegion).toBe(live);
  expect(announce).toHaveBeenCalledWith("Fehler: Could not save Try again.", { queue });
  expect(screen.getByRole("image", { name: "Fehler" })).toBeTruthy();
});

test("off stays silent", async () => {
  await render(<Alert live="off">{body}</Alert>);
  expect(announce).not.toHaveBeenCalled();
});

test("close asks to be dismissed, and open={false} takes it away", async () => {
  const onPress = jest.fn();
  const at = (open: boolean) => <Alert open={open}>{body}<AlertClose onPress={onPress} accessibilityLabel="Schließen" /></Alert>;
  const view = await render(at(true));
  await fireEvent.press(screen.getByRole("button", { name: "Schließen" }));
  expect(onPress).toHaveBeenCalledTimes(1);
  await view.rerender(at(false));
  await act(async () => { await new Promise((resolve) => setTimeout(resolve, 400)); });
  expect(screen.queryByText("Could not save", { includeHiddenElements: true })).toBeNull();
});
