import { useState } from "react";
import { Text } from "react-native";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { CodeBlock, CodeEditor, InlineCode, resolveLanguage, tokenize } from "../src";

const flat = (lines: ReturnType<typeof tokenize>) => lines.map((line) => line.map((token) => token.text).join("")).join("\n");

describe("tokenize", () => {
  const samples: Record<string, string> = {
    tsx: "const a = `x\n${b}`; // done\nfunction f(n: number) { return <A b=\"c\" />; }\n",
    json: "{ \"name\": \"virtari\", \"n\": 1.5e3, \"ok\": true }",
    css: "@media (min-width: 10px) {\n  .a:hover { color: #fff; margin: 0 auto; }\n}",
    html: "<!-- note -->\n<a href=\"/x\" disabled>Link</a>",
    yaml: "name: app\nitems:\n  - id: 1 # one\n",
    md: "# Title\n\nSome **bold** and `code`.\n```\nraw\n```",
    bash: "echo \"$HOME\" # home\n",
    cobol: "MOVE 1 TO X.",
  };
  test.each(Object.entries(samples))("%s gives the source back unchanged", (language, source) => {
    expect(flat(tokenize(source, language))).toBe(source);
  });

  test("roles", () => {
    const [line] = tokenize("const n = 42; // why", "ts");
    expect(line).toEqual(expect.arrayContaining([
      { text: "const", role: "keyword" }, { text: "42", role: "number" }, { text: "// why", role: "comment" },
    ]));
    expect(tokenize("{\"a\": \"b\"}", "json")[0]).toEqual(expect.arrayContaining([{ text: "\"a\"", role: "property" }, { text: "\"b\"", role: "string" }]));
    expect(resolveLanguage("tsx")).toBe("javascript");
    expect(resolveLanguage("cobol")).toBeNull();
  });
});

test("CodeBlock shows every line, numbers them, and names the source", async () => {
  await render(<CodeBlock code={"let a = 1;\nlet b = 2;"} language="js" filename="math.js" showLineNumbers />);
  expect(screen.getByText("math.js")).toBeTruthy();
  expect(screen.getByLabelText("math.js")).toBeTruthy();
  expect(screen.getByText("let a = 1;")).toBeTruthy();
  expect(screen.getAllByText("2", { includeHiddenElements: true })).toHaveLength(2);
  expect(screen.queryByRole("button")).toBeNull();
});

test("the copy button hands over the source and reports the outcome", async () => {
  const onCopy = jest.fn<Promise<void>, [string]>(() => Promise.resolve());
  await render(<CodeBlock code="npm test" onCopy={onCopy} copyLabel="Copy command" copiedLabel="Command copied" />);
  await fireEvent.press(screen.getByRole("button", { name: "Copy command" }));
  expect(onCopy).toHaveBeenCalledWith("npm test");
  expect(await screen.findByRole("button", { name: "Command copied" })).toBeTruthy();

  onCopy.mockImplementationOnce(() => Promise.reject(new Error("denied")));
  await fireEvent.press(screen.getByRole("button"));
  expect(await screen.findByRole("button", { name: "Could not copy" })).toBeTruthy();
});

test("copyable={false} hides the button", async () => {
  await render(<CodeBlock code="x" onCopy={() => {}} copyable={false} />);
  expect(screen.queryByRole("button")).toBeNull();
});

const seen = jest.fn();
function Editor(props: Partial<Parameters<typeof CodeEditor>[0]>) {
  const [value, setValue] = useState("a\nb");
  seen(value);
  return <CodeEditor editorLabel="Script" value={value} onValueChange={setValue} language="js" {...props} />;
}

test("CodeEditor edits, renumbers, and its keys insert at the caret", async () => {
  await render(<Editor />);
  const input = screen.getByLabelText("Script");
  await fireEvent.changeText(input, "a\nb\nc");
  expect(screen.getByText("3", { includeHiddenElements: true })).toBeTruthy();

  expect(screen.queryByRole("button", { name: "Tab" })).toBeNull();
  await fireEvent(input, "focus");
  await fireEvent(input, "selectionChange", { nativeEvent: { selection: { start: 1, end: 1 } } });
  await fireEvent.press(screen.getByRole("button", { name: "Tab" }));
  await fireEvent.press(screen.getByRole("button", { name: "{" }));
  expect(seen).toHaveBeenLastCalledWith("a  {\nb\nc");
});

test("a read-only editor cannot be typed in and offers no keys", async () => {
  await render(<Editor readOnly />);
  const input = screen.getByLabelText("Script");
  expect(input.props.editable).toBe(false);
  await fireEvent(input, "focus");
  expect(screen.queryByRole("button", { name: "Tab" })).toBeNull();
});

test("InlineCode nests in text", async () => {
  await render(<Text>Run <InlineCode>pnpm dev</InlineCode> first.</Text>);
  expect(screen.getByText("pnpm dev")).toBeTruthy();
});

test("every sideways scroller is marked as nested, so Android scrolls it inside a scrolling page", async () => {
  await render(<><CodeBlock code="const a = 1;" maxHeight={120} /><CodeEditor value="x" onValueChange={() => {}} /></>);
  type Node = { type: string; props: Record<string, unknown>; children: (Node | string)[] | null };
  const scrollers: Node[] = [];
  const walk = (node: Node | string | Node[] | null) => {
    if (!node || typeof node === "string") return;
    if (Array.isArray(node)) { node.forEach(walk); return; }
    if (node.type === "RCTScrollView") scrollers.push(node);
    node.children?.forEach(walk);
  };
  walk(screen.toJSON() as Node | Node[] | null);
  expect(scrollers.filter((node) => node.props.horizontal)).toHaveLength(2);
  expect(scrollers.every((node) => node.props.nestedScrollEnabled)).toBe(true);
});
