import { getDocumentAsync } from "expo-document-picker";
import { FieldContext } from "@virtari-packages/native-core";
import { act, fireEvent, render, screen } from "@virtari-packages/native-test";
import { FileUpload, type UploadFile } from "../src";
import { accepts, mimeTypes } from "../src/validate";

jest.mock("expo-document-picker", () => ({ getDocumentAsync: jest.fn() }));
const picker = getDocumentAsync as jest.Mock;
const asset = (name: string, size = 1000, mimeType = "image/png") => ({ uri: `file:///${name}`, name, size, mimeType, lastModified: 0 });
const chosen = (...assets: ReturnType<typeof asset>[]) => picker.mockResolvedValueOnce({ canceled: false, assets });
const file: UploadFile = { uri: "file:///a.pdf", name: "a.pdf", type: "application/pdf", size: 2048 };
beforeEach(() => picker.mockReset());

test("picks, adds to what is there, and asks the system for the right types", async () => {
  const onFilesChange = jest.fn();
  await render(
    <FileUpload.Root multiple accept={{ "image/*": [".png"], "application/pdf": [".pdf"] }} defaultFiles={[file]} onFilesChange={onFilesChange}>
      <FileUpload.Trigger /><FileUpload.List />
    </FileUpload.Root>,
  );
  chosen(asset("b.png"));
  await fireEvent.press(screen.getByRole("button", { name: "Choose files" }));
  expect(picker).toHaveBeenCalledWith({ type: ["image/*", "application/pdf"], multiple: true, copyToCacheDirectory: true });
  expect(onFilesChange).toHaveBeenCalledWith([file, expect.objectContaining({ name: "b.png", type: "image/png" })]);
  expect(screen.getByText("b.png")).toBeTruthy();
});

test("keeps what fits and says why the rest was left out", async () => {
  const onReject = jest.fn();
  await render(
    <FileUpload.Root multiple accept="image/*" maxSize={2048} maxFiles={1} onReject={onReject}>
      <FileUpload.Trigger /><FileUpload.List /><FileUpload.Errors />
    </FileUpload.Root>,
  );
  chosen(asset("big.png", 5000), asset("notes.txt", 10, "text/plain"), asset("one.png"), asset("two.png"));
  await fireEvent.press(screen.getByRole("button", { name: "Choose files" }));
  expect(onReject.mock.calls[0]![0].map((r: { reason: string }) => r.reason)).toEqual(["file-too-large", "file-invalid-type", "too-many-files"]);
  expect(screen.getByText("one.png")).toBeTruthy();
  expect(screen.queryByText("two.png")).toBeNull();
  expect(screen.getByText("big.png is larger than 2.0 KB.")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Dismiss" }));
  expect(screen.queryByText(/larger than/)).toBeNull();
});

test("a cancelled, failed or second pick changes nothing", async () => {
  const onFilesChange = jest.fn(), onPickError = jest.fn();
  await render(<FileUpload.Root onFilesChange={onFilesChange} onPickError={onPickError}><FileUpload.Trigger>Add</FileUpload.Trigger></FileUpload.Root>);
  let finish!: (result: unknown) => void;
  picker.mockReturnValueOnce(new Promise((resolve) => { finish = resolve; }));
  await fireEvent.press(screen.getByRole("button", { name: "Add" }));
  await fireEvent.press(screen.getByRole("button", { name: "Add" }));
  expect(picker).toHaveBeenCalledTimes(1);
  await act(async () => finish({ canceled: true, assets: null }));
  picker.mockRejectedValueOnce(new Error("no permission"));
  await fireEvent.press(screen.getByRole("button", { name: "Add" }));
  expect(onPickError).toHaveBeenCalledWith(expect.objectContaining({ message: "no permission" }));
  expect(onFilesChange).not.toHaveBeenCalled();
});

test("an item reports progress, then its error with a retry", async () => {
  const onRetry = jest.fn();
  const row = (props: object) => <FileUpload.Root defaultFiles={[file]}><FileUpload.List><FileUpload.Item file={file} onRetry={onRetry} {...props} /></FileUpload.List></FileUpload.Root>;
  const view = await render(row({ progress: 40 }));
  expect(screen.getByRole("progressbar", { name: "Uploading a.pdf" })).toHaveAccessibilityValue({ min: 0, max: 100, now: 40 });
  expect(screen.queryByRole("button", { name: "Retry a.pdf" })).toBeNull();
  await view.rerender(row({ error: "Connection lost" }));
  expect(screen.getByText("Connection lost")).toBeTruthy();
  await fireEvent.press(screen.getByRole("button", { name: "Retry a.pdf" }));
  expect(onRetry).toHaveBeenCalledWith(file);
});

test("remove takes the file out, and not while disabled", async () => {
  const onFilesChange = jest.fn(), onRemove = jest.fn();
  const root = (disabled: boolean) => (
    <FileUpload.Root disabled={disabled} defaultFiles={[file]} onFilesChange={onFilesChange}><FileUpload.List><FileUpload.Item file={file} onRemove={onRemove} /></FileUpload.List></FileUpload.Root>
  );
  const view = await render(root(true));
  await fireEvent.press(screen.getByRole("button", { name: "Remove a.pdf" }));
  expect(onRemove).not.toHaveBeenCalled();
  await view.rerender(root(false));
  await fireEvent.press(screen.getByRole("button", { name: "Remove a.pdf" }));
  expect(onRemove).toHaveBeenCalledWith(file);
  expect(onFilesChange).toHaveBeenCalledWith([]);
});

test("the input takes its name from the field and its value from the file", async () => {
  await render(<FieldContext.Provider value={{ label: "Contract" }}><FileUpload.Input /></FieldContext.Provider>);
  const input = screen.getByRole("button", { name: "Contract" });
  expect(input).toHaveAccessibilityValue({ text: "No file chosen" });
  chosen(asset("c.pdf", 1, "application/pdf"));
  await fireEvent.press(input);
  expect(screen.getByRole("button", { name: "Contract" })).toHaveAccessibilityValue({ text: "c.pdf" });
});

test("accept matches by type or by extension, in every form", () => {
  const unknown = { ...file, name: "SCAN.PDF", type: "" };
  expect(accepts({ "application/pdf": [".pdf"] }, unknown)).toBe(true);
  expect(accepts(["application/pdf"], unknown)).toBe(false);
  expect(accepts("image/*, .pdf", unknown)).toBe(true);
  expect(accepts("image/*", file)).toBe(false);
  expect(mimeTypes("image/*, .pdf")).toEqual(["image/*"]);
  expect(mimeTypes()).toEqual(["*/*"]);
});

test("the list takes columns by its own width, up to the most asked for", async () => {
  const files = ["a.pdf", "b.pdf", "c.pdf"].map((name) => ({ ...file, uri: `file:///${name}`, name }));
  await render(<FileUpload.Root defaultFiles={files}><FileUpload.List testID="list" columns={2} /></FileUpload.Root>);
  const wide = (width: number) => fireEvent(screen.getByTestId("list"), "layout", { nativeEvent: { layout: { x: 0, y: 0, width, height: 200 } } });
  const rows = () => screen.getByTestId("list").children as ReturnType<typeof screen.getAllByTestId>;
  expect(screen.getByTestId("list")).not.toHaveStyle({ flexDirection: "row" });
  await wide(700);
  expect(screen.getByTestId("list")).toHaveStyle({ flexDirection: "row", flexWrap: "wrap" });
  expect(rows()[0]).toHaveStyle({ width: "50%" });
  // Room for three, but two were asked for.
  await wide(1200);
  expect(rows()[0]).toHaveStyle({ width: "50%" });
  await wide(390);
  expect(screen.getByTestId("list")).not.toHaveStyle({ flexDirection: "row" });
});
