import { render, screen } from "@virtari-packages/native-test";
import { glass } from "../../native-primitives/test/glassMode";
import { FileUploadInput } from "../src";

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));

test("in liquid glass the file field is glass, and in another mode it is not", async () => {
  await render(<FileUploadInput accessibilityLabel="Attachment" />, glass);
  expect(screen.getAllByTestId("glass-control")).toHaveLength(1);
  await render(<FileUploadInput accessibilityLabel="Attachment" />, { motion: "full" });
  expect(screen.queryByTestId("glass-control")).toBeNull();
});
