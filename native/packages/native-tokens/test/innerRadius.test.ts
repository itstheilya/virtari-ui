import { createTheme, innerRadius } from "../src";

describe("innerRadius", () => {
  it("takes the gap off the outer corner", () => {
    expect(innerRadius(24, 4)).toBe(20);
  });
  it("keeps the part's own role when the gap is as large as the corner", () => {
    expect(innerRadius(12, 16, 6)).toBe(6);
    expect(innerRadius(12, 16)).toBe(0);
  });
  it("is never rounder than the container", () => {
    expect(innerRadius(4, 2, 12)).toBe(4);
  });
  it("keeps a capsule inside a capsule", () => {
    const { radius, size } = createTheme({ radius: "round" });
    expect(innerRadius(radius.segmented, 4)).toBeGreaterThan(size["3xl"]);
  });
  it("goes one level at a time", () => {
    expect(innerRadius(innerRadius(28, 12), 8)).toBe(8);
  });
});

describe.each(["round", "pill"] as const)("%s mode", (mode) => {
  const { radius } = createTheme({ radius: mode });
  it("makes every one-line control a capsule", () => {
    for (const role of ["input", "button", "buttonGroup", "action", "copyButton", "toggle", "paginationButton", "tabsTrigger", "segmented", "toastAction", "dateField", "dateTrigger", "dateCell", "colorPickerField"] as const) {
      expect([role, radius[role]]).toEqual([role, radius.full]);
    }
    // Rows and bars that can be two lines high.
    expect(radius.navItem).toBe(24);
  });
  it("keeps surfaces, text areas and checkboxes finite", () => {
    for (const role of ["textarea", "card", "dialog", "drawer", "toast", "checkbox", "kbd"] as const) expect(radius[role]).toBeLessThanOrEqual(32);
  });
});
