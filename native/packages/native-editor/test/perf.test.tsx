import { Profiler, useState } from "react";
import { fireEvent, render, screen, waitFor } from "@virtari-packages/native-test";
import { Editor, type EditorValue } from "../src";

/* How often each input is drawn, counted by wrapping the real component. */
const mockDraws = new Map<string, number>();
/* Milliseconds React spent drawing, per commit. */
const mockCommits: number[] = [];
jest.mock("../src/BlockInput", () => {
  const actual = jest.requireActual<typeof import("../src/BlockInput")>("../src/BlockInput");
  return { ...actual, BlockInput: (props: Parameters<typeof actual.BlockInput>[0]) => { mockDraws.set(props.unitKey, (mockDraws.get(props.unitKey) ?? 0) + 1); return actual.BlockInput(props); } };
});
const mockCode = { loaded: false };
jest.mock("@virtari-packages/native-code", () => { mockCode.loaded = true; return jest.requireActual<object>("@virtari-packages/native-code"); });

const TYPES = ["paragraph", "bullet", "number", "h2", "check", "quote"] as const;
const long = (count: number): EditorValue => ({
  version: 1,
  blocks: Array.from({ length: count }, (_, i) => ({ id: `b${i}`, type: TYPES[i % TYPES.length]!, text: `Block ${i} with some words in it`, ...(i % 7 === 0 ? { marks: [{ type: "bold" as const, start: 0, end: 5 }] } : null) })),
});

function Host({ start }: { start: EditorValue }) {
  const [value, setValue] = useState(start);
  return <Profiler id="editor" onRender={(_id, _phase, actual) => { mockCommits.push(actual); }}><Editor accessibilityLabel="Long" toolbarPlacement="keyboard" value={value} onValueChange={setValue} /></Profiler>;
}

test("in a document of 300 blocks, typing draws one block again and the highlighter is never loaded", async () => {
  const mount = performance.now();
  await render(<Host start={long(300)} />);
  const mounted = performance.now() - mount;
  expect(mockDraws.size).toBe(300);
  await fireEvent(screen.getByTestId("editor-block-b150"), "focus");

  mockDraws.clear();
  mockCommits.length = 0;
  const times: number[] = [];
  let text = "Block 150 with some words in it";
  for (const letter of " and more") {
    text += letter;
    const started = performance.now();
    await fireEvent.changeText(screen.getByTestId("editor-block-b150"), text);
    times.push(performance.now() - started);
  }
  const react = mockCommits.reduce((sum, time) => sum + time, 0) / 9;
  expect([...mockDraws.keys()]).toEqual(["b150"]);
  expect(mockDraws.get("b150")).toBe(9);

  mockDraws.clear();
  const started = performance.now();
  await fireEvent.changeText(screen.getByTestId("editor-block-b150"), `${text}\n`);
  const split = performance.now() - started;
  // Enter adds a block. The rows after it move down by one, so they are drawn again; the rows before it are not.
  expect(mockDraws.has("b149")).toBe(false);
  expect(mockDraws.has("b0")).toBe(false);

  const sorted = [...times].sort((a, b) => a - b);
  // eslint-disable-next-line no-console
  console.info(`300 blocks: mount ${mounted.toFixed(0)} ms, keystroke ${react.toFixed(1)} ms of React work (${sorted[4]!.toFixed(0)} ms median with the test harness), 1 of 300 inputs drawn per keystroke; Enter ${split.toFixed(0)} ms, ${mockDraws.size} inputs drawn`);
  expect(react).toBeLessThan(60);
  expect(mockCode.loaded).toBe(false);
}, 60000);

test("the highlighter loads when a document holds a code block", async () => {
  await render(<Editor accessibilityLabel="Code" defaultValue={{ version: 1, blocks: [{ id: "c", type: "code", text: "const a = 1;", language: "ts" }] }} />);
  await waitFor(() => expect(mockCode.loaded).toBe(true));
  expect(screen.getByText("const")).toBeTruthy();
});
