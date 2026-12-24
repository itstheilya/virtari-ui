import { render, screen } from "@virtari-packages/native-test";
import { KbdShortcut } from "../src";

test("shows signs and speaks names for each platform", async () => {
  await render(<><KbdShortcut combo="mod+shift+k" platform="mac" /><KbdShortcut combo="Cmd + Esc" platform="other" /></>);
  expect(screen.getByLabelText("Command + Shift + K")).toHaveTextContent("⌘ ⇧ K");
  expect(screen.getByLabelText("Windows + Escape")).toHaveTextContent("Win + Esc");
});

test("the spoken words can be translated", async () => {
  await render(<KbdShortcut combo="mod+k" platform="mac" accessibilityLabel="Befehl K" />);
  expect(screen.getByLabelText("Befehl K")).toBeTruthy();
});
