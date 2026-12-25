import { createHistory, recordHistory, travelHistory } from "../src/history";

describe("history", () => {
  test("typing in one place within a second is one step, and a new change forgets redo", () => {
    const log = createHistory<string>();
    recordHistory(log, "", "type:a", 1000);
    recordHistory(log, "h", "type:a", 1500);
    recordHistory(log, "he", "type:a", 3000);
    recordHistory(log, "hel", "type:b", 3100);
    recordHistory(log, "hell", "", 3200);
    expect(log.past).toEqual(["", "he", "hel", "hell"]);
    expect(travelHistory(log, "hello", "undo")).toBe("hell");
    expect(travelHistory(log, "hell", "undo")).toBe("hel");
    expect(travelHistory(log, "hel", "redo")).toBe("hell");
    recordHistory(log, "hell", "", 4000);
    expect(log.future).toEqual([]);
    expect(travelHistory(log, "x", "redo")).toBeUndefined();
  });
  test("keeps the last hundred steps", () => {
    const log = createHistory<number>();
    for (let i = 0; i < 150; i++) recordHistory(log, i);
    expect(log.past).toHaveLength(100);
    expect(log.past[0]).toBe(50);
  });
});
