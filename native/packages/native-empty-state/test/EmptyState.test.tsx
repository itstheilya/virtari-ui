import { Text } from "react-native";
import { render, screen } from "@virtari-packages/native-test";
import { EmptyState, EmptyStateActions, EmptyStateDescription, EmptyStateIcon, EmptyStateTitle } from "../src";

test.each(["vertical", "horizontal"] as const)("%s reads title, words and actions, not the icon", async (orientation) => {
  await render(
    <EmptyState orientation={orientation}>
      <EmptyStateIcon><Text>icon</Text></EmptyStateIcon>
      <EmptyStateTitle>No messages</EmptyStateTitle>
      <EmptyStateDescription>They appear here.</EmptyStateDescription>
      <EmptyStateActions><Text>New</Text></EmptyStateActions>
    </EmptyState>,
  );
  expect(screen.getByRole("header", { name: "No messages" })).toBeTruthy();
  expect(screen.getByText("They appear here.")).toBeTruthy();
  expect(screen.getByText("New")).toBeTruthy();
  expect(screen.queryByText("icon")).toBeNull();
  expect(screen.getByText("icon", { includeHiddenElements: true })).toBeTruthy();
});
