import { render, screen } from "@virtari-packages/native-test";
import { Flag, countryCodes, flagEmoji, hasFlag, registerFlags } from "../src";

test("codes become the matching emoji", () => {
  expect(flagEmoji("de")).toBe("🇩🇪");
  expect(flagEmoji("gb-sct")).toBe("🏴󠁧󠁢󠁳󠁣󠁴󠁿");
  expect(flagEmoji("sh-ac")).toBe("🇦🇨");
  expect(flagEmoji("es-ct")).toBeNull();
  expect(flagEmoji("nope")).toBeNull();
  expect(hasFlag("DE")).toBe(false);
});

test("a title makes it an image, otherwise it is hidden from screen readers", async () => {
  await render(<><Flag code="fr" title="France" /><Flag code="de" testID="quiet" /></>);
  expect(screen.getByRole("image", { name: "France" })).toBeTruthy();
  expect(screen.queryByTestId("quiet")).toBeNull();
  expect(screen.getByTestId("quiet", { includeHiddenElements: true })).toBeTruthy();
});

test("every code has something to show, and an app can replace a drawing", async () => {
  for (const code of countryCodes) if (!code.startsWith("es-")) expect(flagEmoji(code)).toBeTruthy();
  registerFlags({ jp: '<svg viewBox="0 0 4 3"><circle cx="2" cy="1.5" r="1" fill="#b00"/></svg>' });
  await render(<Flag code="jp" title="Japan" />);
  expect(screen.queryByText("🇯🇵", { includeHiddenElements: true })).toBeNull();
});
