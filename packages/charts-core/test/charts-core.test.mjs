import assert from "node:assert/strict";
import test from "node:test";
import {
  createFormatter, describeSeries, formatChange, funnelPath, heatLevel, polar, relativeChange, resolveSankey, roundedRect, springEase, staggered,
  toCalendar, toNumber, toWaterfall,
} from "../dist/index.js";

test("springs start at 0, end at exactly 1 and stay close to it", () => {
  for (const name of ["settle", "slide", "bud"]) {
    const ease = springEase(name);
    assert.equal(ease(0), 0);
    assert.equal(ease(1), 1);
    assert.ok(Math.abs(ease(0.999) - 1) < 0.01, `${name} lands without a jump`);
    for (let t = 0; t <= 1; t += 0.05) assert.ok(ease(t) < 1.1, `${name} overshoots by less than 10%`);
  }
});

test("staggered marks begin in order and all finish", () => {
  assert.equal(staggered(0.4, 0, 1), 0.4);
  assert.ok(staggered(0.3, 0, 5) > staggered(0.3, 2, 5));
  for (let i = 0; i < 5; i++) {
    assert.equal(staggered(0, i, 5), 0);
    assert.equal(staggered(1, i, 5), 1);
  }
});

test("formats", () => {
  assert.equal(createFormatter("compact", "en")(12_400), "12.4K");
  assert.equal(createFormatter("percent", "en")(0.256), "25.6%");
  assert.equal(createFormatter({ currency: "USD", maximumFractionDigits: 0 }, "en")(1200), "$1,200");
  assert.equal(createFormatter((v) => `${v} ms`)(4), "4 ms");
  assert.equal(createFormatter("number", "en")(NaN), "–");
  assert.equal(formatChange(relativeChange(100, 112), "en"), "+12%");
  assert.equal(relativeChange(-10, -5), 0.5);
  assert.equal(formatChange(relativeChange(0, 5), "en"), "–");
});

test("missing values are not zero", () => {
  for (const value of [null, undefined, "", "x", Infinity]) assert.ok(Number.isNaN(toNumber(value)));
  assert.equal(toNumber(0), 0);
  assert.equal(toNumber("4.5"), 4.5);
});

test("waterfall keeps a running level and totals start at zero", () => {
  const steps = toWaterfall([{ n: "A", v: 10 }, { n: "B", v: -4 }, { n: "C", total: true }], "n", "v");
  assert.deepEqual(steps.map((s) => [s.start, s.end, s.total]), [[0, 10, false], [10, 6, false], [0, 6, true]]);
});

test("heat levels", () => {
  assert.deepEqual([0, 1, 20, 21, 100, 140].map((v) => heatLevel(v, 100)), [0, 1, 1, 2, 5, 5]);
  assert.equal(heatLevel(5, 0), 0);
});

test("paths stay finite", () => {
  assert.equal(roundedRect(0, 0, 0, 10, [2, 2, 2, 2]), "");
  for (const path of [roundedRect(0, 0, 3, 4, [6, 6, 0, 0]), funnelPath([10, 4, 0], 300, 100), funnelPath([0, 0], 300, 100, true)]) {
    assert.match(path, /^M.*Z$/);
    assert.doesNotMatch(path, /NaN|Infinity|undefined/);
  }
  const [x, y] = polar(50, 50, 50, 90);
  assert.ok(Math.abs(x - 100) < 1e-9 && Math.abs(y - 50) < 1e-9);
});

test("sankey drops links it cannot draw", () => {
  const links = resolveSankey([{ key: "a" }, { key: "b" }], [{ source: "a", target: "b", value: 2 }, { source: "a", target: "x", value: 2 }, { source: "b", target: "a", value: 0 }]);
  assert.deepEqual(links, [{ source: 0, target: 1, value: 2 }]);
});

test("calendar lays days out by week", () => {
  const { rows, columns, columnLabels, cells } = toCalendar(
    [{ date: "2026-03-01", value: 3 }, { date: "2026-02-16", value: 1 }, { date: "2026-02-22", value: 2 }], { locale: "en" },
  );
  assert.deepEqual([rows[0], rows[6]], ["Mon", "Sun"]);
  assert.deepEqual(columns, ["2026-02-16", "2026-02-23"]);
  assert.equal(columnLabels["2026-02-16"], "Feb");
  assert.deepEqual(cells.map((c) => [c.row, c.column]), [["Mon", "2026-02-16"], ["Sun", "2026-02-16"], ["Sun", "2026-02-23"]]);
  assert.deepEqual(toCalendar([]).columns, []);
});

test("calendar leaves out a month name that has no room", () => {
  const { columns, columnLabels } = toCalendar([{ date: "2026-06-29", value: 1 }, { date: "2026-08-01", value: 1 }], { locale: "en" });
  assert.equal(columnLabels[columns[0]], "");
  assert.equal(columnLabels[columns[1]], "Jul");
});

test("the spoken summary names the first, last, lowest and highest point", () => {
  const text = describeSeries([{ m: "Jan", v: 4 }, { m: "Feb", v: null }, { m: "Mar", v: 9 }], "m", [{ key: "v", label: "Sales" }], String);
  assert.equal(text, "Sales: Jan 4 → Mar 9, ↓ Jan 4, ↑ Mar 9.");
});
