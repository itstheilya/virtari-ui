import { StyleSheet } from "react-native";
import IconUsers from "@tabler/icons-react-native/IconUsers";
import { ICON_BESIDE } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { render, screen } from "@virtari-packages/native-test";
import { Heading, Text, type HeadingSize } from "../src";
import { HEADING_STEPS, TEXT_STEPS } from "../src/Text.tokens";

const sizeOf = (id: string) => StyleSheet.flatten(screen.getByTestId(id, { includeHiddenElements: true }).props.style).width;

test.each(Object.keys(HEADING_STEPS) as HeadingSize[])("an icon beside text of size %s fits it, whatever its own size says", async (size) => {
  await render(
    <>
      <Heading size={size} leftSection={<Icon testID="heading" icon={IconUsers} />}>Team</Heading>
      <Text size={size} rightSection={<Icon testID="text" icon={IconUsers} size={12} />}>Team</Text>
    </>,
  );
  expect(sizeOf("heading")).toBe(ICON_BESIDE[HEADING_STEPS[size].size]);
  expect(sizeOf("text")).toBe(ICON_BESIDE[TEXT_STEPS[size].size]);
});

test("a heading with an icon is still announced as a heading", async () => {
  await render(<Heading level={2} leftSection={<Icon icon={IconUsers} />}>Team</Heading>);
  expect(screen.getByRole("header", { name: "Team" })).toBeTruthy();
});
