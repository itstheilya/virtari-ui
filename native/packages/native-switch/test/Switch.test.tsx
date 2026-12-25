import { StyleSheet, View } from "react-native";
import { tonalSurfaces, type GlassLayerProps, type GlassLensProps, type SurfaceMode } from "@virtari-packages/native-core";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { FieldContext } from "@virtari-packages/native-core";
import { Switch } from "../src";

test("a tap toggles it and it is announced as a switch", async () => {
  const onCheckedChange = jest.fn();
  await render(<Switch accessibilityLabel="Sounds" onCheckedChange={onCheckedChange} />);
  await fireEvent.press(screen.getByRole("switch", { name: "Sounds", checked: false }));
  expect(onCheckedChange).toHaveBeenCalledWith(true);
  expect(screen.getByRole("switch", { checked: true })).toBeTruthy();
});

test("a controlled switch keeps its value", async () => {
  await render(<Switch accessibilityLabel="Sounds" checked={false} />);
  await fireEvent.press(screen.getByRole("switch"));
  expect(screen.getByRole("switch", { checked: false })).toBeTruthy();
});

test("disabled and read-only block it, and a field names it", async () => {
  const onCheckedChange = jest.fn();
  await render(<>
    <Switch accessibilityLabel="Off" disabled onCheckedChange={onCheckedChange} />
    <FieldContext.Provider value={{ label: "Locked", readOnly: true }}><Switch onCheckedChange={onCheckedChange} /></FieldContext.Provider>
  </>);
  await fireEvent.press(screen.getByRole("switch", { name: "Off", disabled: true }));
  await fireEvent.press(screen.getByRole("switch", { name: "Locked" }));
  expect(onCheckedChange).not.toHaveBeenCalled();
});

/* A stand-in for the liquid glass mode: glass controls, a lens, and a navigation material that is not solid. */
const lensMode: SurfaceMode = {
  name: "liquid-glass",
  glassControls: true,
  material: ({ style }: GlassLayerProps) => <View testID="glass" style={style} />,
  lens: ({ style }: GlassLensProps) => <View testID="lens" style={style} />,
  table: (scheme, neutral) => { const table = tonalSurfaces(scheme, neutral); return { ...table, navigation: { ...table.navigation, kind: "liquid" } }; },
};
const liquid = { motion: "full", surfaceStyle: lensMode } as const;
const count = (id: string) => screen.queryAllByTestId(id, { includeHiddenElements: true }).length;

test("in a mode with a lens the knob carries one, in both directions, and still toggles", async () => {
  for (const dir of ["ltr", "rtl"] as const) {
    const view = await render(<Switch accessibilityLabel="Sounds" />, { ...liquid, dir });
    expect(count("lens")).toBe(1);
    const lens = screen.getByTestId("lens", { includeHiddenElements: true });
    // Laid out at its lifted size: 1.6 knobs, and no wider than 0.91 of the track.
    expect(StyleSheet.flatten(lens.parent!.props.style)).toMatchObject({ height: expect.closeTo(24 * 1.6), width: expect.closeTo(58 * 0.91) });
    await fireEvent.press(screen.getByRole("switch"));
    expect(screen.getByRole("switch", { checked: true })).toBeTruthy();
    await view.unmount();
  }
});

test("other modes and reduced motion keep the plain knob", async () => {
  for (const provider of [undefined, { motion: "full" } as const, { motion: "reduced", surfaceStyle: lensMode } as const]) {
    const view = await render(<Switch accessibilityLabel="Sounds" />, provider);
    expect(count("lens")).toBe(0);
    await view.unmount();
  }
});
