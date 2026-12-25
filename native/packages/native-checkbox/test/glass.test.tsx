import { StyleSheet } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { createTheme } from "@virtari-packages/native-core";
import { glass } from "../../native-primitives/test/glassMode";
import { glassMode } from "../../native-primitives/test/glassMode";
import { CheckboxCard, PillCheckbox, PillCheckboxItem } from "../src";
import { CARD_BORDER, CARD_DYE } from "../src/Checkbox.tokens";

type Node = { props: { style?: unknown }; children?: (Node | string)[] | null };
const all = (node: Node | Node[] | string | null): Node[] => Array.isArray(node) ? node.flatMap(all) : !node || typeof node === "string" ? [] : [node, ...all((node.children ?? []) as Node[])];
const washes = () => all(screen.toJSON() as Node).map((node) => StyleSheet.flatten(node.props.style as object) as Record<string, unknown> | undefined)
  .filter((style) => style?.borderWidth === CARD_BORDER) as Record<string, string>[];

test("in liquid glass a chosen card is a 16% wash of the primary color with its outline, on a card of glass", async () => {
  await render(<CheckboxCard checked label="Priority" description="A reply within a day" />, glass);
  expect(screen.getByTestId("glass-card")).toBeTruthy();
  const theme = createTheme({ surfaceStyle: glassMode });
  const chosen = washes().find((style) => style.borderColor === theme.color.primarySolid)!;
  expect(chosen.backgroundColor).toMatch(new RegExp(`, ${CARD_DYE}\\)$`));
  // Only primary ink is readable on glass.
  expect(StyleSheet.flatten(screen.getByText("A reply within a day").props.style).color).toBe(theme.color.text);
});

test("another mode keeps the wash and the muted description", async () => {
  await render(<CheckboxCard checked label="Priority" description="A reply within a day" />, { motion: "full" });
  const theme = createTheme();
  expect(washes().some((style) => style.backgroundColor === theme.color.primaryBgSubtle)).toBe(true);
  expect(StyleSheet.flatten(screen.getByText("A reply within a day").props.style).color).toBe(theme.color.textMuted);
});

test("in a glass mode a chosen pill is filled with the primary color, and stays a wash in the others", async () => {
  const { color } = createTheme();
  const view = await render(<PillCheckbox><PillCheckboxItem checked>News</PillCheckboxItem></PillCheckbox>, glass);
  expect(washes().some((style) => style.backgroundColor === color.primarySolid)).toBe(true);
  expect(StyleSheet.flatten(screen.getByText("News").props.style).color).toBe(color.onPrimary);
  await view.unmount();
  await render(<PillCheckbox><PillCheckboxItem checked>News</PillCheckboxItem></PillCheckbox>, { motion: "full" });
  expect(washes().some((style) => style.backgroundColor === color.primaryBgSubtle)).toBe(true);
});
