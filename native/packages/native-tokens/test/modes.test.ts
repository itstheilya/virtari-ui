import { createTheme, tonal, tonalSurfaces, type SurfaceMode } from "../src";

test("tonal is the mode when none is given", () => {
  expect(createTheme().surfaceStyle).toBe("tonal");
  expect(createTheme({ surfaceStyle: tonal }).surface).toEqual(createTheme().surface);
  expect(createTheme({ scheme: "dark" }).surface.overlay.shadow).toContain("rgba(0, 0, 0");
});

test("the same options return the same theme, and a different mode object never shares one", () => {
  const first: SurfaceMode = { name: "bordered", table: (scheme, n) => ({ ...tonalSurfaces(scheme, n), canvas: "#010101" }) };
  const second: SurfaceMode = { name: "bordered", table: (scheme, n) => ({ ...tonalSurfaces(scheme, n), canvas: "#020202" }) };
  expect(createTheme({ surfaceStyle: first })).toBe(createTheme({ surfaceStyle: first }));
  expect(createTheme({ surfaceStyle: first }).surface.canvas).toBe("#010101");
  expect(createTheme({ surfaceStyle: second }).surface.canvas).toBe("#020202");
  expect(createTheme({ surfaceStyle: tonal })).toBe(createTheme({ surfaceStyle: tonal }));
  expect(createTheme({ surfaceStyle: first }).surfaceStyle).toBe("bordered");
});

test("a mode name instead of a mode object is refused with a message", () => {
  expect(() => createTheme({ surfaceStyle: "glass" as never })).toThrow(/mode object/);
});
