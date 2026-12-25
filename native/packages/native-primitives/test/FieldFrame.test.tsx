import { StyleSheet, View } from "react-native";
import { Surface, createTheme } from "@virtari-packages/native-core";
import { render, screen } from "@virtari-packages/native-test";
import { FIELD_GLASS_OUTLINE, FieldFrame, fieldFrameStyle } from "../src";
import { glass, glassMode } from "./glassMode";

const flat = (id: string) => StyleSheet.flatten(screen.getByTestId(id).props.style);

test("in liquid glass a field is glass with a full edge, and the glass is its first child", async () => {
  await render(<FieldFrame testID="field"><View testID="inside" /></FieldFrame>, glass);
  const style = flat("field");
  expect(style.backgroundColor).toBe("transparent");
  expect(style.borderWidth).toBe(1);
  expect(style.borderColor).toBe(style.borderBottomColor);
  expect(style.borderColor).not.toBe("transparent");
  expect((screen.getByTestId("field").children[0] as unknown as { props: { testID: string } }).props.testID).toBe("glass-control");
});

test("an invalid field on glass takes an outline, until it is focused", async () => {
  const view = await render(<FieldFrame testID="field" status="error" />, glass);
  expect(flat("field")).toMatchObject({ outlineWidth: FIELD_GLASS_OUTLINE, outlineOffset: -FIELD_GLASS_OUTLINE });
  await view.rerender(<FieldFrame testID="field" status="error" focused />);
  expect(flat("field").outlineOffset).toBe(0);
});

test("a disabled field, a field that lies on glass, and a field in another mode keep their fill", async () => {
  const view = await render(<FieldFrame testID="field" disabled />, glass);
  expect(screen.queryByTestId("glass-control")).toBeNull();
  expect(flat("field").backgroundColor).not.toBe("transparent");
  await view.rerender(<Surface><FieldFrame testID="field" /></Surface>);
  expect(screen.queryByTestId("glass-control")).toBeNull();
  expect(flat("field").backgroundColor).not.toBe("transparent");
  await render(<FieldFrame testID="plain" />, { motion: "full" });
  expect(flat("plain").backgroundColor).not.toBe("transparent");
});

test("without the flag the frame style is what it was", () => {
  const theme = createTheme({ surfaceStyle: glassMode });
  expect(fieldFrameStyle(theme, { status: "error" })).toEqual(fieldFrameStyle(theme, { status: "error", glass: false }));
  expect(fieldFrameStyle(theme, {}).backgroundColor).toBe(theme.surface.field.fill);
});
