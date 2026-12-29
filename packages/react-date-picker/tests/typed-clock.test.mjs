import assert from "node:assert/strict";
import { test } from "node:test";
import { resolveTypedClock } from "../src/typed-clock-value.ts";

const examples = [
  ["2", "", "p", 14, 0],
  ["10", "", "p", 22, 0],
  ["11", "", "a", 11, 0],
  ["2", "30", "P", 14, 30],
  ["1", "30", "p", 13, 30],
  ["02", "05", "a", 2, 5],
  ["10", "00", "p", 22, 0],
  ["10", "00", "A", 10, 0],
  ["11", "59", "p", 23, 59],
  ["12", "", "a", 0, 0],
  ["12", "", "p", 12, 0],
  ["12", "15", "a", 0, 15],
  ["12", "15", "P", 12, 15],
];

for (const [hourText, minuteText, suffix, hour, minute] of examples) {
  test(`resolves ${hourText}:${minuteText}${suffix}`, () => {
    assert.deepEqual(resolveTypedClock(hourText, minuteText, suffix), { hour, minute });
  });
}

for (const [hour, minute, suffix] of [
  ["13", "", "p"], ["14", "30", "a"], ["2", "3", "p"], ["2", "7", "p"],
  ["0", "15", "p"], ["23", "0", "p"], ["", "30", "a"], ["2", "60", "p"],
  ["002", "30", "p"], ["2", "030", "p"],
]) {
  test(`rejects ${hour}:${minute}${suffix}`, () => {
    assert.equal(resolveTypedClock(hour, minute, suffix), null);
  });
}
