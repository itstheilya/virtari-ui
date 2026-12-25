import assert from "node:assert/strict";
import test from "node:test";
import { compare, rawElements } from "../check-component-reuse.mjs";

const counts = (raw) => Object.fromEntries(Object.entries(raw).map(([element, lines]) => [element, lines.length]));

test("raw elements that render are found, text and code samples are not", () => {
  const text = `
    // <button>
    const sample = "<input />";
    export const A = () => <div title="<kbd>"><button>{"<table>"}</button>{open ? <kbd>Esc</kbd> : <Button />}</div>;`;
  assert.deepEqual(counts(rawElements(text)), { button: 1, kbd: 1 });
});

test("a hidden input and an element that only wears a Badge or a Chip are allowed", () => {
  assert.deepEqual(rawElements('export const A = () => <input type="hidden" name="a" />;'), {});
  assert.deepEqual(rawElements("export const A = () => <Chip asChild><button>All</button></Chip>;"), {});
  assert.deepEqual(rawElements("export const A = () => <Badge asChild>{on ? <button>All</button> : null}</Badge>;"), {});
  assert.deepEqual(counts(rawElements("export const A = () => <Chip><button>All</button></Chip>;")), { button: 1 });
  assert.deepEqual(counts(rawElements("export const A = () => <DialogTrigger asChild><button>Open</button></DialogTrigger>;")), { button: 1 });
});

test("React Native controls count when they come from react-native, also under another name", () => {
  const own = 'import { Pressable } from "@virtari-packages/native-primitives"; export const A = () => <Pressable />;';
  const raw = 'import { Pressable as Press, TextInput, View } from "react-native"; export const A = () => <View><Press /><TextInput /></View>;';
  assert.deepEqual(rawElements(own, { native: true }), {});
  assert.deepEqual(counts(rawElements(raw, { native: true })), { Pressable: 1, TextInput: 1 });
});

test("the list has to match what is there, in both directions, and needs reasons", () => {
  const reason = "The component itself, nothing else renders it.";
  const found = { "packages/a/src/A.tsx": { button: [3, 9] } };
  assert.deepEqual(compare(found, { "packages/a/src/A.tsx": { button: [2, reason] } }), []);
  assert.match(compare(found, {})[0], /A\.tsx:3,9 draws 2 <button>, 0 listed\. Use Button/);
  assert.match(compare(found, { "packages/a/src/A.tsx": { button: [3, reason] } })[0], /Lower the number/);
  assert.match(compare(found, { "packages/a/src/A.tsx": { button: [2, "because"] } })[0], /has no reason/);
  assert.match(compare({}, { "packages/a/src/A.tsx": { button: [2, reason] } })[0], /no longer draws/);
});
