import { AccessibilityInfo } from "react-native";
import * as Clipboard from "expo-clipboard";
import { act, fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { CopyButton } from "../src";

jest.mock("expo-clipboard", () => ({ setStringAsync: jest.fn() }));
const write = Clipboard.setStringAsync as jest.Mock;
const say = jest.spyOn(AccessibilityInfo, "announceForAccessibility").mockImplementation(() => {});
beforeEach(() => { write.mockReset().mockResolvedValue(true); say.mockClear(); });

test("copies, shows and speaks the result, then goes back", async () => {
  const onCopied = jest.fn();
  await render(<CopyButton text="abc" label="Copy" feedbackMs={30} onCopied={onCopied} />);
  await fireEvent.press(screen.getByRole("button", { name: "Copy" }));
  await waitFor(() => expect(onCopied).toHaveBeenCalledTimes(1));
  expect(write).toHaveBeenCalledWith("abc");
  expect(say).toHaveBeenCalledWith("Copied");
  expect(screen.getByRole("button", { name: "Copy" })).toHaveTextContent(/^Copied/);
  await act(() => new Promise((done) => setTimeout(done, 60)));
  expect(screen.getByRole("button")).toHaveTextContent(/^Copy(?!ied)/);
});

test("a refused or failed copy is an error, not a success", async () => {
  const onCopied = jest.fn(), onCopyError = jest.fn();
  await render(<CopyButton text="abc" onCopied={onCopied} onCopyError={onCopyError} />);
  write.mockResolvedValueOnce(false);
  await fireEvent.press(screen.getByRole("button", { name: "Copy to clipboard" }));
  await waitFor(() => expect(onCopyError).toHaveBeenCalledTimes(1));
  write.mockRejectedValueOnce(new Error("no"));
  await fireEvent.press(screen.getByRole("button"));
  await waitFor(() => expect(onCopyError).toHaveBeenCalledTimes(2));
  expect(say).toHaveBeenLastCalledWith("Could not copy");
  expect(onCopied).not.toHaveBeenCalled();
});
