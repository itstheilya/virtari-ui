import { AccessibilityInfo } from "react-native";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { ALERT_ACTIONS_BESIDE } from "../src/Alert.tokens";
import { Alert, AlertActions, AlertClose, AlertContent, AlertDescription, AlertIcon, AlertTitle, type AlertVariant } from "../src";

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

test("actions sit under the words while the alert is narrow and beside them once it is wide", async () => {
  const { Text } = jest.requireActual("react-native");
  await render(
    <Alert testID="alert" live="off">
      <AlertIcon />
      <AlertContent><AlertTitle>Trial ends</AlertTitle></AlertContent>
      <AlertClose testID="close" onPress={() => {}} />
      <AlertActions testID="actions"><Text>Later</Text></AlertActions>
    </Alert>,
  );
  const order = () => screen.getByTestId("alert").children.map((child) => (typeof child === "string" ? child : child.props.testID));
  expect(screen.getByTestId("actions")).toHaveStyle({ width: "100%" });
  expect(order().slice(-2)).toEqual(["close", "actions"]);
  await fireEvent(screen.getByTestId("alert"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width: ALERT_ACTIONS_BESIDE, height: 60 } } });
  expect(screen.getByTestId("actions")).toHaveStyle({ flexShrink: 0, alignSelf: "center" });
  expect(order().slice(-2)).toEqual(["actions", "close"]);
});
