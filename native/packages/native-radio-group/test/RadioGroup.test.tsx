import { StyleSheet, View } from "react-native";
import { tonalSurfaces, type GlassLayerProps, type GlassLensProps, type SurfaceMode } from "@virtari-packages/native-core";
import { fireEvent, render, screen } from "@virtari-packages/native-test";
import { PillRadio, PillRadioItem, RadioCard, RadioField, RadioGroup, SegmentedRadio, SegmentedRadioItem } from "../src";

test("one choice at a time, and pressing it again changes nothing", async () => {
  const onValueChange = jest.fn();
  await render(<RadioGroup label="Plan" defaultValue="a" onValueChange={onValueChange}><RadioField value="a" label="A" /><RadioCard value="b" label="B" /></RadioGroup>);
  await fireEvent.press(screen.getByRole("radio", { name: "A" }));
  expect(onValueChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("radio", { name: "B" }));
  expect(onValueChange).toHaveBeenCalledWith("b");
  expect(screen.getByRole("radio", { name: "A", checked: false })).toBeTruthy();
  expect(screen.getByRole("radio", { name: "B", checked: true })).toBeTruthy();
});

test("a controlled group keeps the value it is given", async () => {
  const onValueChange = jest.fn();
  await render(<PillRadio accessibilityLabel="Sort" value="new" onValueChange={onValueChange}><PillRadioItem value="new">Newest</PillRadioItem><PillRadioItem value="old">Oldest</PillRadioItem></PillRadio>);
  await fireEvent.press(screen.getByRole("radio", { name: "Oldest" }));
  expect(onValueChange).toHaveBeenCalledWith("old");
  expect(screen.getByRole("radio", { name: "Newest", checked: true })).toBeTruthy();
});

test("segments select, skip disabled ones, and call their own onPress once", async () => {
  const onValueChange = jest.fn(), onPress = jest.fn();
  await render(
    <SegmentedRadio accessibilityLabel="Range" defaultValue="day" onValueChange={onValueChange}>
      <SegmentedRadioItem value="day">Day</SegmentedRadioItem>
      <SegmentedRadioItem value="week" onPress={onPress}>Week</SegmentedRadioItem>
      <SegmentedRadioItem value="year" disabled>Year</SegmentedRadioItem>
    </SegmentedRadio>,
  );
  await fireEvent.press(screen.getByRole("radio", { name: "Year", disabled: true }));
  expect(onValueChange).not.toHaveBeenCalled();
  await fireEvent.press(screen.getByRole("radio", { name: "Week" }));
  expect(onValueChange).toHaveBeenCalledTimes(1);
  expect(onPress).toHaveBeenCalledTimes(1);
  expect(screen.getByRole("radio", { name: "Week", checked: true })).toBeTruthy();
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

const segments = (orientation: "horizontal" | "vertical" = "horizontal") => (
  <SegmentedRadio accessibilityLabel="Range" defaultValue="day" orientation={orientation}>
    <SegmentedRadioItem value="day">Day</SegmentedRadioItem>
    <SegmentedRadioItem value="week">Week</SegmentedRadioItem>
  </SegmentedRadio>
);

test.each(["horizontal", "vertical"] as const)("in a mode with glass controls a %s segmented track is glass with a lens, and the other labels are quieter", async (orientation) => {
  await render(segments(orientation), liquid);
  expect(count("glass")).toBe(1);
  expect(count("lens")).toBe(1);
  const ink = (name: string) => StyleSheet.flatten(screen.getByText(name).props.style).color;
  expect(ink("Week")).not.toBe(ink("Day"));
  await fireEvent.press(screen.getByRole("radio", { name: "Week" }));
  expect(screen.getByRole("radio", { name: "Week", checked: true })).toBeTruthy();
});

test("other modes and reduced motion keep the segmented track as it was", async () => {
  for (const provider of [undefined, { motion: "full" } as const, { motion: "reduced", surfaceStyle: { ...lensMode, material: undefined, glassControls: false } } as const]) {
    const view = await render(segments(), provider);
    expect(count("glass")).toBe(0);
    expect(count("lens")).toBe(0);
    const ink = (name: string) => StyleSheet.flatten(screen.getByText(name).props.style).color;
    expect(ink("Week")).not.toBe(ink("Day"));
    await view.unmount();
  }
});
