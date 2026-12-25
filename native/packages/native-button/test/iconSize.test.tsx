import { StyleSheet } from "react-native";
import IconPlus from "@tabler/icons-react-native/IconPlus";
import { CONTROL_ICON } from "@virtari-packages/native-core";
import { Icon } from "@virtari-packages/native-icons";
import { render, screen } from "@virtari-packages/native-test";
import { BUTTON_SIZES, Button, type ButtonSize } from "../src";

const sizeOf = (id: string) => StyleSheet.flatten(screen.getByTestId(id, { includeHiddenElements: true }).props.style).width;

test.each(Object.keys(BUTTON_SIZES) as ButtonSize[])("a %s button gives every icon the size that fits its text", async (size) => {
  await render(<Button size={size} leftSection={<Icon testID="plain" icon={IconPlus} />} rightSection={<Icon testID="sized" icon={IconPlus} size={16} />}>Add</Button>);
  const fits = CONTROL_ICON[BUTTON_SIZES[size].text as keyof typeof CONTROL_ICON];
  expect([sizeOf("plain"), sizeOf("sized")]).toEqual([fits, fits]);
});

test("an icon that stands alone keeps its own size", async () => {
  await render(<Icon testID="alone" icon={IconPlus} size="lg" />);
  expect(sizeOf("alone")).toBe(24);
});
